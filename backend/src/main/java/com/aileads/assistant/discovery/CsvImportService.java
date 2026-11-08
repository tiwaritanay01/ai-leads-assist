package com.aileads.assistant.discovery;

import com.aileads.assistant.crm.LeadActivity;
import com.aileads.assistant.crm.LeadActivityRepository;
import com.aileads.assistant.leads.Lead;
import com.aileads.assistant.leads.LeadContact;
import com.aileads.assistant.leads.LeadRepository;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
public class CsvImportService {

    private final LeadRepository leadRepository;
    private final LeadActivityRepository activityRepository;

    public CsvImportService(LeadRepository leadRepository, LeadActivityRepository activityRepository) {
        this.leadRepository = leadRepository;
        this.activityRepository = activityRepository;
    }

    public static class CsvImportResult {
        private int totalProcessed;
        private int importedCount;
        private int duplicateCount;
        private int errorCount;
        private List<String> errors = new ArrayList<>();

        public CsvImportResult(int total, int imported, int duplicates, int errors, List<String> errorList) {
            this.totalProcessed = total;
            this.importedCount = imported;
            this.duplicateCount = duplicates;
            this.errorCount = errors;
            this.errors = errorList;
        }

        public int getTotalProcessed() { return totalProcessed; }
        public int getImportedCount() { return importedCount; }
        public int getDuplicateCount() { return duplicateCount; }
        public int getErrorCount() { return errorCount; }
        public List<String> getErrors() { return errors; }
    }

    @Transactional
    public CsvImportResult importCsv(InputStream inputStream) {
        int total = 0;
        int imported = 0;
        int duplicates = 0;
        int errorCount = 0;
        List<String> errors = new ArrayList<>();

        try (Reader reader = new InputStreamReader(inputStream, StandardCharsets.UTF_8);
             CSVParser csvParser = new CSVParser(reader, CSVFormat.DEFAULT
                     .builder()
                     .setHeader()
                     .setSkipHeaderRecord(true)
                     .setIgnoreHeaderCase(true)
                     .setTrim(true)
                     .build())) {

            for (CSVRecord record : csvParser) {
                total++;
                try {
                    String businessName = getHeaderValue(record, "business_name", "company", "name", "business");
                    if (businessName == null || businessName.isBlank()) {
                        errorCount++;
                        errors.add("Row " + total + ": Missing required business name");
                        continue;
                    }

                    String website = getHeaderValue(record, "website", "url", "web");
                    String email = getHeaderValue(record, "email", "primary_email", "mail", "contact_email");
                    String phone = getHeaderValue(record, "phone", "primary_phone", "mobile", "tel");
                    String industry = getHeaderValue(record, "industry", "sector", "category");
                    String city = getHeaderValue(record, "city", "location");

                    // Check duplicate by website or email
                    if ((website != null && !website.isBlank() && leadRepository.existsByWebsite(website)) ||
                        (email != null && !email.isBlank() && leadRepository.existsByPrimaryEmail(email))) {
                        duplicates++;
                        continue;
                    }

                    Lead lead = new Lead(businessName, website, industry != null ? industry : "General", email, "CSV_IMPORT");
                    lead.setCity(city);
                    lead.setPrimaryPhone(phone);
                    lead = leadRepository.save(lead);

                    if (email != null && !email.isBlank()) {
                        LeadContact contact = new LeadContact(lead, businessName + " Representative", email, phone, "CSV Row " + total, true);
                        lead.getContacts().add(contact);
                    }

                    LeadActivity activity = new LeadActivity(lead, "DISCOVERED", "Imported via CSV bulk ingestion (Row " + total + ")");
                    activityRepository.save(activity);

                    imported++;
                } catch (Exception ex) {
                    errorCount++;
                    errors.add("Row " + total + ": " + ex.getMessage());
                }
            }

        } catch (Exception e) {
            errors.add("Failed to parse CSV stream: " + e.getMessage());
            errorCount++;
        }

        return new CsvImportResult(total, imported, duplicates, errorCount, errors);
    }

    private String getHeaderValue(CSVRecord record, String... headers) {
        for (String h : headers) {
            if (record.isMapped(h)) {
                String val = record.get(h);
                if (val != null && !val.isBlank()) {
                    return val.trim();
                }
            }
        }
        return null;
    }
}

