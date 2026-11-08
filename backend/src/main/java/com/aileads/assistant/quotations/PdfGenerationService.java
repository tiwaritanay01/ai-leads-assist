package com.aileads.assistant.quotations;

import com.aileads.assistant.business.BusinessProfile;
import com.aileads.assistant.business.BusinessService;
import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

@Service
public class PdfGenerationService {

    private final BusinessService businessService;

    public PdfGenerationService(BusinessService businessService) {
        this.businessService = businessService;
    }

    public byte[] generateQuotationPdf(Quotation quotation) throws Exception {
        BusinessProfile profile = businessService.getProfile();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        Document document = new Document(PageSize.A4, 40, 40, 45, 45);
        PdfWriter writer = PdfWriter.getInstance(document, out);

        document.open();

        // Color Palette
        Color primaryCharcoal = new Color(24, 25, 27);
        Color accentTerracotta = new Color(194, 65, 12);
        Color mutedGrey = new Color(110, 115, 125);
        Color lightBg = new Color(248, 246, 242);
        Color borderHairline = new Color(225, 220, 212);

        // Fonts
        Font fontTitle = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, primaryCharcoal);
        Font fontSubtitle = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, accentTerracotta);
        Font fontHeading = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, primaryCharcoal);
        Font fontBody = FontFactory.getFont(FontFactory.HELVETICA, 9.5f, primaryCharcoal);
        Font fontMuted = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, mutedGrey);
        Font fontBold = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, primaryCharcoal);
        Font fontPrice = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, accentTerracotta);

        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd MMM yyyy").withZone(ZoneId.of("UTC"));

        // 1. Header Table (Business Details vs Quotation Metadata)
        PdfPTable headerTable = new PdfPTable(2);
        headerTable.setWidthPercentage(100);
        headerTable.setWidths(new float[]{60, 40});

        // Left: Business Info
        PdfPCell leftCell = new PdfPCell();
        leftCell.setBorder(Rectangle.NO_BORDER);
        leftCell.addElement(new Paragraph(profile.getBusinessName().toUpperCase(), fontTitle));
        leftCell.addElement(new Paragraph(profile.getCorePositioning(), fontMuted));
        leftCell.addElement(new Paragraph("Developer: " + profile.getDeveloperName() + " | Email: " + profile.getPublicEmail(), fontMuted));
        leftCell.addElement(new Paragraph("Website: " + profile.getWebsiteUrl(), fontMuted));
        headerTable.addCell(leftCell);

        // Right: Quotation Details
        PdfPCell rightCell = new PdfPCell();
        rightCell.setBorder(Rectangle.NO_BORDER);
        rightCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        Paragraph qNum = new Paragraph(quotation.getQuotationNumber(), fontSubtitle);
        qNum.setAlignment(Element.ALIGN_RIGHT);
        rightCell.addElement(qNum);

        Paragraph dateP = new Paragraph("Date: " + dtf.format(quotation.getIssueDate()), fontMuted);
        dateP.setAlignment(Element.ALIGN_RIGHT);
        rightCell.addElement(dateP);

        Paragraph valP = new Paragraph("Valid Until: " + dtf.format(quotation.getValidUntil()), fontMuted);
        valP.setAlignment(Element.ALIGN_RIGHT);
        rightCell.addElement(valP);

        Paragraph statusP = new Paragraph("Status: " + quotation.getStatus().name(), fontBold);
        statusP.setAlignment(Element.ALIGN_RIGHT);
        rightCell.addElement(statusP);

        headerTable.addCell(rightCell);
        document.add(headerTable);

        // Divider
        document.add(new Paragraph(" "));
        PdfPTable divider = new PdfPTable(1);
        divider.setWidthPercentage(100);
        PdfPCell divCell = new PdfPCell();
        divCell.setBorder(Rectangle.BOTTOM);
        divCell.setBorderColor(borderHairline);
        divCell.setBorderWidth(1.2f);
        divider.addCell(divCell);
        document.add(divider);
        document.add(new Paragraph(" "));

        // 2. Client & Project Overview Box
        PdfPTable clientTable = new PdfPTable(2);
        clientTable.setWidthPercentage(100);
        clientTable.setWidths(new float[]{50, 50});

        PdfPCell c1 = new PdfPCell();
        c1.setBackgroundColor(lightBg);
        c1.setPadding(10);
        c1.setBorderColor(borderHairline);
        c1.addElement(new Paragraph("PREPARED FOR", fontSubtitle));
        c1.addElement(new Paragraph(quotation.getClientName(), fontBold));
        if (quotation.getClientCompany() != null) c1.addElement(new Paragraph(quotation.getClientCompany(), fontBody));
        if (quotation.getClientEmail() != null) c1.addElement(new Paragraph(quotation.getClientEmail(), fontMuted));
        clientTable.addCell(c1);

        PdfPCell c2 = new PdfPCell();
        c2.setBackgroundColor(lightBg);
        c2.setPadding(10);
        c2.setBorderColor(borderHairline);
        c2.addElement(new Paragraph("ENGAGEMENT SUMMARY", fontSubtitle));
        c2.addElement(new Paragraph(quotation.getProjectTitle(), fontBold));
        c2.addElement(new Paragraph("Timeline: ~" + quotation.getEstimatedWeeks() + " Weeks (" + quotation.getTotalEstimatedHours() + " Engineering Hours)", fontMuted));
        c2.addElement(new Paragraph("Model: " + quotation.getPricingModel(), fontMuted));
        clientTable.addCell(c2);

        document.add(clientTable);
        document.add(new Paragraph(" "));

        // 3. Executive Summary
        document.add(new Paragraph("1. Executive Summary & Objective", fontHeading));
        Paragraph summaryPara = new Paragraph(quotation.getExecutiveSummary(), fontBody);
        summaryPara.setSpacingAfter(10);
        document.add(summaryPara);

        // 4. Modular Scope of Work & Pricing Table
        document.add(new Paragraph("2. Scope of Work & Deliverables", fontHeading));
        PdfPTable itemsTable = new PdfPTable(4);
        itemsTable.setWidthPercentage(100);
        itemsTable.setWidths(new float[]{32, 42, 12, 14});
        itemsTable.setSpacingBefore(6);
        itemsTable.setSpacingAfter(12);

        // Table Header
        addTableHeader(itemsTable, "Module / Deliverable", fontBold, lightBg, borderHairline);
        addTableHeader(itemsTable, "Functional Description", fontBold, lightBg, borderHairline);
        addTableHeader(itemsTable, "Hours", fontBold, lightBg, borderHairline);
        addTableHeader(itemsTable, "Amount", fontBold, lightBg, borderHairline);

        for (QuotationItem item : quotation.getItems()) {
            addTableCell(itemsTable, item.getModuleName() + "\n(" + item.getComplexity() + " complexity)", fontBold, borderHairline);
            addTableCell(itemsTable, item.getDescription(), fontBody, borderHairline);
            addTableCell(itemsTable, item.getEstimatedHours() + " hrs", fontMuted, borderHairline);
            addTableCell(itemsTable, "$" + item.getLineTotal().setScale(2), fontBold, borderHairline);
        }

        // Total Row
        PdfPCell totLbl = new PdfPCell(new Phrase("Total Project Commitment", fontBold));
        totLbl.setColspan(3);
        totLbl.setBackgroundColor(lightBg);
        totLbl.setPadding(8);
        totLbl.setHorizontalAlignment(Element.ALIGN_RIGHT);
        totLbl.setBorderColor(borderHairline);
        itemsTable.addCell(totLbl);

        PdfPCell totVal = new PdfPCell(new Phrase("$" + quotation.getTotalAmount().setScale(2), fontPrice));
        totVal.setBackgroundColor(lightBg);
        totVal.setPadding(8);
        totVal.setHorizontalAlignment(Element.ALIGN_RIGHT);
        totVal.setBorderColor(borderHairline);
        itemsTable.addCell(totVal);

        document.add(itemsTable);

        // 5. Payment Terms & Milestones
        document.add(new Paragraph("3. Payment Schedule & Milestones", fontHeading));
        Paragraph payP = new Paragraph(quotation.getPaymentTerms(), fontBody);
        payP.setSpacingAfter(10);
        document.add(payP);

        // 6. Assumptions & Exclusions
        document.add(new Paragraph("4. Assumptions & Exclusions", fontHeading));
        Paragraph assP = new Paragraph("• Assumptions: " + quotation.getAssumptions() + "\n• Exclusions: " + quotation.getExclusions(), fontMuted);
        assP.setSpacingAfter(14);
        document.add(assP);

        // 7. Formal Acceptance Section
        PdfPTable signTable = new PdfPTable(2);
        signTable.setWidthPercentage(100);
        signTable.setWidths(new float[]{50, 50});
        signTable.setSpacingBefore(10);

        PdfPCell s1 = new PdfPCell();
        s1.setBorderColor(borderHairline);
        s1.setPadding(10);
        s1.addElement(new Paragraph("AUTHORIZED CONSULTANT", fontSubtitle));
        s1.addElement(new Paragraph(profile.getDeveloperName() + "\nStudio Tiwari", fontBold));
        s1.addElement(new Paragraph("Signature: _______________________", fontMuted));
        s1.addElement(new Paragraph("Date: " + dtf.format(quotation.getIssueDate()), fontMuted));
        signTable.addCell(s1);

        PdfPCell s2 = new PdfPCell();
        s2.setBorderColor(borderHairline);
        s2.setPadding(10);
        s2.addElement(new Paragraph("CLIENT ACCEPTANCE", fontSubtitle));
        s2.addElement(new Paragraph(quotation.getClientName() + "\n" + (quotation.getClientCompany() != null ? quotation.getClientCompany() : "Client Representative"), fontBold));
        s2.addElement(new Paragraph("Signature: _______________________", fontMuted));
        s2.addElement(new Paragraph("Date: ___________________________", fontMuted));
        signTable.addCell(s2);

        document.add(signTable);

        document.close();
        return out.toByteArray();
    }

    private void addTableHeader(PdfPTable table, String text, Font font, Color bg, Color border) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(bg);
        cell.setBorderColor(border);
        cell.setPadding(7);
        table.addCell(cell);
    }

    private void addTableCell(PdfPTable table, String text, Font font, Color border) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBorderColor(border);
        cell.setPadding(6);
        table.addCell(cell);
    }
}

