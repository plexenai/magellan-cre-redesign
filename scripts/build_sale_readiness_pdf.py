from pathlib import Path

from reportlab.lib.colors import Color, HexColor, white
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.utils import ImageReader
from reportlab.lib.units import inch
from reportlab.pdfbase.acroform import AcroForm
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "output" / "pdf" / "commercial-property-sale-readiness-checklist.pdf"
HERO_IMAGE = ROOT / "assets" / "hero-gas-convenience-2026.jpg"
LOGO = ROOT / "assets" / "magellan-group-logo.png"

PAGE_W, PAGE_H = letter
NAVY = HexColor("#0B1F3F")
BLUE = HexColor("#0071E3")
GOLD = HexColor("#B88A35")
INK = HexColor("#1D1D1F")
TEXT = HexColor("#515154")
MIST = HexColor("#F5F5F7")
LINE = HexColor("#D7D9DE")
SOFT_BLUE = HexColor("#EDF5FE")


styles = getSampleStyleSheet()
styles.add(
    ParagraphStyle(
        name="BodySmall",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=TEXT,
        spaceAfter=4,
    )
)
styles.add(
    ParagraphStyle(
        name="Body",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=10,
        leading=15,
        textColor=TEXT,
    )
)
styles.add(
    ParagraphStyle(
        name="Intro",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=11,
        leading=17,
        textColor=TEXT,
    )
)
styles.add(
    ParagraphStyle(
        name="CoverIntro",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=11,
        leading=17,
        textColor=HexColor("#D7E7F8"),
    )
)


def draw_crop_image(c, path, x, y, width, height):
    image = ImageReader(str(path))
    source_w, source_h = image.getSize()
    scale = max(width / source_w, height / source_h)
    draw_w = source_w * scale
    draw_h = source_h * scale
    c.saveState()
    clip = c.beginPath()
    clip.rect(x, y, width, height)
    c.clipPath(clip, stroke=0, fill=0)
    c.drawImage(
        image,
        x + (width - draw_w) / 2,
        y + (height - draw_h) / 2,
        draw_w,
        draw_h,
        mask="auto",
    )
    c.restoreState()


def draw_logo(c, x, y, width=0.48 * inch):
    if LOGO.exists():
        c.drawImage(str(LOGO), x, y, width=width, height=width, preserveAspectRatio=True, mask="auto")
    c.setFillColor(NAVY)
    c.setFont("Times-Bold", 13)
    c.drawString(x + width + 9, y + 0.27 * inch, "THE MAGELLAN GROUP")
    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 6.5)
    c.drawString(x + width + 9, y + 0.11 * inch, "COMMERCIAL REAL ESTATE")


def draw_header(c, page_number, section):
    c.setFillColor(white)
    c.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    draw_logo(c, 0.62 * inch, PAGE_H - 0.78 * inch, 0.38 * inch)
    c.setFillColor(TEXT)
    c.setFont("Helvetica-Bold", 7)
    c.drawRightString(PAGE_W - 0.62 * inch, PAGE_H - 0.47 * inch, section.upper())
    c.setStrokeColor(LINE)
    c.setLineWidth(0.6)
    c.line(0.62 * inch, PAGE_H - 0.92 * inch, PAGE_W - 0.62 * inch, PAGE_H - 0.92 * inch)
    c.setFillColor(TEXT)
    c.setFont("Helvetica", 7)
    c.drawString(0.62 * inch, 0.38 * inch, "Commercial Property Sale-Readiness Checklist")
    c.drawRightString(PAGE_W - 0.62 * inch, 0.38 * inch, f"{page_number} / 7")


def paragraph(c, text, x, y_top, width, style="Body"):
    p = Paragraph(text, styles[style])
    _, height = p.wrap(width, PAGE_H)
    p.drawOn(c, x, y_top - height)
    return y_top - height


def section_title(c, eyebrow, title, intro=None):
    c.setFillColor(BLUE)
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(0.72 * inch, PAGE_H - 1.3 * inch, eyebrow.upper())
    c.setFillColor(INK)
    c.setFont("Times-Bold", 25)
    c.drawString(0.72 * inch, PAGE_H - 1.72 * inch, title)
    y = PAGE_H - 1.92 * inch
    if intro:
        y = paragraph(c, intro, 0.72 * inch, y, PAGE_W - 1.44 * inch, "Intro") - 0.1 * inch
    return y


def checkbox(c, form: AcroForm, name, label, x, y, width=6.25 * inch):
    form.checkbox(
        name=name,
        x=x,
        y=y - 2,
        size=10,
        buttonStyle="check",
        borderWidth=0.8,
        borderColor=BLUE,
        fillColor=white,
        textColor=BLUE,
        forceBorder=True,
    )
    paragraph(c, label, x + 18, y + 8, width - 18, "BodySmall")


def checklist_group(c, form, title, items, y, prefix):
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 10.5)
    c.drawString(0.78 * inch, y, title)
    y -= 0.28 * inch
    for index, item in enumerate(items, 1):
        checkbox(c, form, f"{prefix}_{index}", item, 0.8 * inch, y)
        y -= 0.29 * inch
    return y - 0.12 * inch


def field(c, form, name, label, x, y, width, height=22, multiline=False):
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(x, y + height + 5, label.upper())
    form.textfield(
        name=name,
        x=x,
        y=y,
        width=width,
        height=height,
        borderStyle="solid",
        borderWidth=0.7,
        borderColor=LINE,
        fillColor=white,
        textColor=INK,
        fontName="Helvetica",
        fontSize=9,
        forceBorder=True,
        fieldFlags="multiline" if multiline else "",
    )


def callout(c, title, body, y):
    h = 0.74 * inch
    c.setFillColor(SOFT_BLUE)
    c.roundRect(0.72 * inch, y - h, PAGE_W - 1.44 * inch, h, 4, stroke=0, fill=1)
    c.setFillColor(BLUE)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(0.92 * inch, y - 0.23 * inch, title.upper())
    paragraph(c, body, 0.92 * inch, y - 0.32 * inch, PAGE_W - 1.84 * inch, "BodySmall")
    return y - h - 0.18 * inch


def build_pdf():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(OUTPUT), pagesize=letter)
    c.setTitle("Commercial Property Sale-Readiness Checklist")
    c.setAuthor("The Magellan Group | J. Max Hamidi, CCIM")
    form = c.acroForm

    # Page 1 - Cover
    draw_crop_image(c, HERO_IMAGE, 0, 0, PAGE_W, PAGE_H)
    c.saveState()
    c.setFillColor(Color(0.025, 0.07, 0.15, alpha=0.82))
    c.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    c.restoreState()
    c.setFillColor(GOLD)
    c.rect(0.72 * inch, PAGE_H - 1.35 * inch, 0.62 * inch, 2, stroke=0, fill=1)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(1.46 * inch, PAGE_H - 1.39 * inch, "THE MAGELLAN GROUP | OWNER RESOURCE")
    c.setFillColor(white)
    c.setFont("Times-Bold", 34)
    c.drawString(0.72 * inch, PAGE_H - 2.45 * inch, "Commercial Property")
    c.drawString(0.72 * inch, PAGE_H - 2.98 * inch, "Sale-Readiness Checklist")
    c.setFillColor(HexColor("#D7E7F8"))
    c.setFont("Helvetica", 12)
    paragraph(
        c,
        "A practical working guide for owners preparing to evaluate timing, documentation, market position, and the next conversation before a commercial property sale.",
        0.74 * inch,
        PAGE_H - 3.45 * inch,
        5.65 * inch,
        "CoverIntro",
    )
    c.setFillColor(white)
    c.setFont("Times-Bold", 17)
    c.drawString(0.74 * inch, 1.62 * inch, "J. Max Hamidi, CCIM")
    c.setFillColor(HexColor("#D7E7F8"))
    c.setFont("Helvetica", 9)
    c.drawString(0.74 * inch, 1.36 * inch, "Personal attention. Candid advice. Experienced commercial judgment.")
    c.setStrokeColor(GOLD)
    c.setLineWidth(2)
    c.line(0.74 * inch, 1.05 * inch, 2.2 * inch, 1.05 * inch)
    c.setFont("Helvetica", 7.5)
    c.drawString(0.74 * inch, 0.75 * inch, "The Magellan Group | Germantown, Tennessee | max@ccim.net | (901) 606-4941")
    c.showPage()

    # Page 2 - Snapshot
    draw_header(c, 2, "Owner and Property Snapshot")
    y = section_title(
        c,
        "Start with the decision",
        "What are you preparing for?",
        "Completing every field is not required. The goal is to identify what is known, what is missing, and what deserves a closer conversation before the property reaches the market.",
    )
    field(c, form, "owner_name", "Owner / entity", 0.72 * inch, y - 0.54 * inch, 3.25 * inch)
    field(c, form, "property_address", "Property address", 4.12 * inch, y - 0.54 * inch, 3.15 * inch)
    field(c, form, "property_type", "Property type", 0.72 * inch, y - 1.12 * inch, 2.1 * inch)
    field(c, form, "occupancy", "Current occupancy", 2.97 * inch, y - 1.12 * inch, 1.75 * inch)
    field(c, form, "target_timing", "Potential sale timing", 4.87 * inch, y - 1.12 * inch, 2.4 * inch)
    y -= 1.62 * inch
    y = checklist_group(
        c,
        form,
        "Owner objectives",
        [
            "I have identified why a sale is being considered now.",
            "The ownership group is generally aligned on timing and expectations.",
            "I understand whether debt, partners, taxes, or estate planning may affect the decision.",
            "I have considered whether operational or leasing improvements should happen before a sale.",
            "I can describe the result that would make a transaction worthwhile.",
        ],
        y,
        "objective",
    )
    callout(c, "Readiness is not a promise to sell", "A disciplined review can also reveal that the better decision is to improve, refinance, hold, or wait.", y)
    c.showPage()

    # Page 3 - Financials
    draw_header(c, 3, "Financial and Operating Records")
    y = section_title(
        c,
        "The income story",
        "Can a serious buyer follow the numbers?",
        "Clean, current records help a buyer understand performance and reduce avoidable questions during pricing, underwriting, and due diligence.",
    )
    y = checklist_group(
        c,
        form,
        "Core financial records",
        [
            "Trailing twelve-month income and expense statement is current.",
            "Prior two to three years of property operating statements are organized.",
            "Current rent roll agrees with lease and payment records.",
            "Real estate taxes, insurance, utilities, repairs, and management costs are documented.",
            "Capital expenditures and deferred maintenance are separated from recurring expenses.",
            "Security deposits, delinquencies, concessions, and credits are documented.",
        ],
        y,
        "financial",
    )
    y = checklist_group(
        c,
        form,
        "Questions to resolve",
        [
            "Are any expenses paid by ownership that should be normalized for a buyer?",
            "Are there one-time income items or unusual expenses that need explanation?",
            "Can each major number be supported with a statement, invoice, lease, or other record?",
        ],
        y,
        "financial_question",
    )
    field(c, form, "financial_notes", "Financial records or explanations still needed", 0.78 * inch, 0.82 * inch, 6.75 * inch, 48, multiline=True)
    c.showPage()

    # Page 4 - Leases
    draw_header(c, 4, "Leases and Tenant Strength")
    y = section_title(
        c,
        "Income quality",
        "What will a buyer learn from the leases?",
        "The headline rent matters, but buyers also examine remaining term, options, reimbursements, tenant strength, rollover risk, and obligations that affect future cash flow.",
    )
    y = checklist_group(
        c,
        form,
        "Lease file",
        [
            "Every current lease, amendment, renewal, assignment, and guaranty is available.",
            "Lease abstracts or a clear lease summary have been prepared.",
            "Renewal options, termination rights, exclusives, and restrictions are identified.",
            "Expense reimbursements and escalation terms are being applied correctly.",
            "Tenant improvement, repair, signage, and maintenance obligations are understood.",
            "Any verbal arrangements or unresolved tenant disputes have been documented.",
        ],
        y,
        "lease",
    )
    y = checklist_group(
        c,
        form,
        "Rollover and concentration",
        [
            "Lease expirations over the next 36 months are mapped.",
            "Major tenant concentration and vacancy exposure are understood.",
            "Tenant sales, credit, or operating information is available when appropriate and permitted.",
        ],
        y,
        "rollover",
    )
    field(c, form, "lease_notes", "Lease or tenant issues to discuss", 0.78 * inch, 0.82 * inch, 6.75 * inch, 48, multiline=True)
    c.showPage()

    # Page 5 - Property and diligence
    draw_header(c, 5, "Property, Title, and Environmental")
    y = section_title(
        c,
        "The physical asset",
        "Is the diligence file taking shape?",
        "Commercial buyers often evaluate physical condition, access, zoning, title, surveys, environmental history, and planned capital needs alongside the income stream.",
    )
    y = checklist_group(
        c,
        form,
        "Property and legal records",
        [
            "Current survey, legal description, parcel information, and site plans are available.",
            "Title documents, easements, restrictions, shared-access agreements, and liens are identified.",
            "Zoning, permitted use, certificates of occupancy, and material permits are documented.",
            "Building plans, warranties, service contracts, and major repair records are organized.",
            "Roof, HVAC, paving, structure, lighting, signage, and life-safety conditions are understood.",
            "Known deferred maintenance and near-term capital projects have realistic cost expectations.",
        ],
        y,
        "property",
    )
    y = checklist_group(
        c,
        form,
        "Environmental readiness",
        [
            "Existing environmental reports and remediation records are available.",
            "Underground storage tanks, fuel systems, or other regulated conditions are documented.",
            "Any known environmental matter has been discussed with appropriate legal and technical professionals.",
        ],
        y,
        "environmental",
    )
    field(c, form, "property_notes", "Physical, title, zoning, or environmental concerns", 0.78 * inch, 0.76 * inch, 6.75 * inch, 44, multiline=True)
    c.showPage()

    # Page 6 - Strategy and diligence
    draw_header(c, 6, "Positioning, Confidentiality, and Diligence")
    y = section_title(
        c,
        "Prepare the process",
        "How should the property enter the market?",
        "A sale strategy should reflect the owner's objectives, the asset's condition, the likely buyer pool, and the level of confidentiality the situation requires.",
    )
    y = checklist_group(
        c,
        form,
        "Market positioning",
        [
            "A realistic pricing discussion has considered income, lease quality, capital needs, and comparable activity.",
            "The likely buyer profile and reasons that buyer would value the asset are understood.",
            "The property's strongest facts can be supported without overstating performance or future potential.",
            "Photography, plans, financial summaries, and offering materials can be prepared professionally.",
        ],
        y,
        "positioning",
    )
    y = checklist_group(
        c,
        form,
        "Confidentiality and buyer diligence",
        [
            "The owner has decided what information can be shared, when, and under what confidentiality terms.",
            "Tenant, employee, customer, and vendor communications have been considered.",
            "Buyer qualification standards and proof-of-funds expectations are clear.",
            "A secure, organized diligence file can be assembled for qualified prospects.",
            "Decision-makers and professional advisors can respond during negotiations and diligence.",
        ],
        y,
        "process",
    )
    callout(c, "A good process protects attention", "Preparation helps ownership spend time on credible buyers and material decisions instead of rebuilding the file during every conversation.", y)
    c.showPage()

    # Page 7 - Summary and next step
    draw_header(c, 7, "Readiness Summary")
    y = section_title(
        c,
        "A candid next step",
        "What deserves attention before a sale discussion?",
        "Use this page to capture the few issues that matter most. The goal is not to make the property perfect; it is to enter the next conversation with the facts organized and the owner's priorities clear.",
    )
    field(c, form, "strengths", "Three strengths a qualified buyer should understand", 0.72 * inch, y - 0.9 * inch, 6.85 * inch, 54, multiline=True)
    field(c, form, "gaps", "Three gaps to resolve or explain", 0.72 * inch, y - 1.92 * inch, 6.85 * inch, 54, multiline=True)
    field(c, form, "questions", "Questions for a confidential sale-readiness discussion", 0.72 * inch, y - 2.94 * inch, 6.85 * inch, 54, multiline=True)
    c.setFillColor(NAVY)
    c.roundRect(0.72 * inch, 1.42 * inch, PAGE_W - 1.44 * inch, 1.12 * inch, 5, stroke=0, fill=1)
    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(0.98 * inch, 2.23 * inch, "CONFIDENTIAL NEXT STEP")
    c.setFillColor(white)
    c.setFont("Times-Bold", 15)
    c.drawString(0.98 * inch, 1.92 * inch, "Discuss sale readiness and the property story with Max.")
    c.setFont("Helvetica", 9)
    c.drawString(0.98 * inch, 1.66 * inch, "max@ccim.net  |  (901) 606-4941  |  magellancre.com")
    disclaimer = (
        "This checklist is provided for general educational and organizational purposes only. It is not an appraisal, broker opinion of value, "
        "offer, legal advice, tax advice, accounting advice, environmental advice, or a promise of financing or transaction results. Property owners "
        "should consult their own licensed legal, tax, accounting, engineering, and environmental professionals. Brokerage representation is established "
        "only through a separate written agreement."
    )
    paragraph(c, disclaimer, 0.72 * inch, 1.16 * inch, PAGE_W - 1.44 * inch, "BodySmall")
    c.save()
    return OUTPUT


if __name__ == "__main__":
    print(build_pdf())
