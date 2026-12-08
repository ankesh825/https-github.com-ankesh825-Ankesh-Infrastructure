import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  COMPANY_DEFAULTS,
  DEPARTMENTS,
  PERMISSIONS,
  PROJECT_LIFECYCLE_STAGES,
  ROLE_PERMISSION_MAP,
  ROLES,
} from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Ankesh Infrastructure Enterprise Database...");

  // 1. Seed Permissions
  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: { module: perm.module, description: perm.description },
      create: perm,
    });
  }

  // 2. Seed Roles & RolePermissions
  for (const roleDef of ROLES) {
    const role = await prisma.role.upsert({
      where: { code: roleDef.code },
      update: { name: roleDef.name, description: roleDef.description },
      create: roleDef,
    });

    const permCodes = ROLE_PERMISSION_MAP[roleDef.code] ?? [];
    for (const pCode of permCodes) {
      const perm = await prisma.permission.findUnique({ where: { code: pCode } });
      if (perm) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
          update: {},
          create: { roleId: role.id, permissionId: perm.id },
        });
      }
    }
  }

  // 3. Seed Founder User (Ankesh Diwakar)
  const founderPasswordHash = await bcrypt.hash("Founder@Ankesh2026!", 10);
  const founderUser = await prisma.user.upsert({
    where: { email: "founder@ankeshinfrastructure.com" },
    update: { name: COMPANY_DEFAULTS.founderName },
    create: {
      email: "founder@ankeshinfrastructure.com",
      name: COMPANY_DEFAULTS.founderName,
      passwordHash: founderPasswordHash,
      isActive: true,
    },
  });

  const founderRole = await prisma.role.findUnique({ where: { code: "FOUNDER" } });
  if (founderRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: founderUser.id, roleId: founderRole.id } },
      update: {},
      create: { userId: founderUser.id, roleId: founderRole.id },
    });
  }

  // 4. Seed Sample Customer & Vendor test accounts (explicitly labeled as sample accounts)
  const samplePassHash = await bcrypt.hash("DemoUser@2026!", 10);

  const sampleCustomerUser = await prisma.user.upsert({
    where: { email: "client.sample@ankeshinfrastructure.com" },
    update: {},
    create: {
      email: "client.sample@ankeshinfrastructure.com",
      name: "Sample Fuel Retail Client",
      phone: "+91-9800000001",
      passwordHash: samplePassHash,
      isActive: true,
    },
  });
  const customerRole = await prisma.role.findUnique({ where: { code: "CUSTOMER" } });
  if (customerRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: sampleCustomerUser.id, roleId: customerRole.id } },
      update: {},
      create: { userId: sampleCustomerUser.id, roleId: customerRole.id },
    });
  }
  const sampleCustomer = await prisma.customer.upsert({
    where: { userId: sampleCustomerUser.id },
    update: {},
    create: {
      userId: sampleCustomerUser.id,
      companyName: "Sample Highway Energy Ventures (Demo)",
      city: "Lucknow",
      state: "Uttar Pradesh",
    },
  });

  const sampleVendorUser = await prisma.user.upsert({
    where: { email: "vendor.sample@ankeshinfrastructure.com" },
    update: {},
    create: {
      email: "vendor.sample@ankeshinfrastructure.com",
      name: "Sample Canopy Steel Fabricators (Demo)",
      phone: "+91-9800000002",
      passwordHash: samplePassHash,
      isActive: true,
    },
  });
  const vendorRole = await prisma.role.findUnique({ where: { code: "VENDOR" } });
  if (vendorRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: sampleVendorUser.id, roleId: vendorRole.id } },
      update: {},
      create: { userId: sampleVendorUser.id, roleId: vendorRole.id },
    });
  }
  await prisma.vendor.upsert({
    where: { userId: sampleVendorUser.id },
    update: {},
    create: {
      userId: sampleVendorUser.id,
      companyName: "Sample PEB & Canopy Structures Ltd (Demo)",
      vendorType: "SUPPLIER",
      serviceCategories: "PEB Canopy, Structural Steel, Cladding",
      city: "Indore",
      state: "Madhya Pradesh",
      verificationStatus: "PENDING",
    },
  });

  // 5. Seed 12 Departments (honestly vacant until staffed by Founder)
  const deptMap: Record<string, string> = {};
  for (const dept of DEPARTMENTS) {
    const record = await prisma.department.upsert({
      where: { code: dept.code },
      update: { name: dept.name, responsibilities: dept.responsibilities },
      create: {
        code: dept.code,
        name: dept.name,
        responsibilities: dept.responsibilities,
        isVacant: true,
      },
    });
    deptMap[dept.code] = record.id;
  }

  // 6. Seed Editable System Settings
  const defaultSettings = [
    { key: "company_name", value: COMPANY_DEFAULTS.name, description: "Official Company Name" },
    { key: "company_tagline", value: COMPANY_DEFAULTS.tagline, description: "Primary Corporate Tagline" },
    { key: "company_subtagline", value: COMPANY_DEFAULTS.subTagline, description: "Secondary Positioning Tagline" },
    { key: "founder_name", value: COMPANY_DEFAULTS.founderName, description: "Founder & CEO Name" },
    { key: "contact_email", value: COMPANY_DEFAULTS.email, description: "Public Contact Email" },
    { key: "contact_phone", value: COMPANY_DEFAULTS.phone, description: "Public Contact Phone" },
    { key: "headquarters", value: COMPANY_DEFAULTS.headquarters, description: "Office Address" },
    { key: "social_linkedin", value: "", description: "LinkedIn Company URL" },
    { key: "social_youtube", value: "", description: "YouTube Channel URL" },
  ];
  for (const setting of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  // 7. Seed Sample Conceptual Petrol Pump Project with 21 Lifecycle Stages (clearly flagged isSample: true)
  const existingSampleProject = await prisma.project.findUnique({
    where: { projectCode: "AI-PP-SAMPLE-001" },
  });

  if (!existingSampleProject) {
    const sampleProject = await prisma.project.create({
      data: {
        projectCode: "AI-PP-SAMPLE-001",
        name: "NH-27 Highway Retail Fuel Outlet (Sample Conceptual Project)",
        category: "PETROL_PUMP",
        customerId: sampleCustomer.id,
        managerId: founderUser.id,
        location: "NH-27 Corridor (Sample Site)",
        plotAreaSqFt: 18500,
        budget: 14500000,
        spent: 0,
        currentStageNum: 7,
        currentPhaseName: "Concept Development",
        status: "PLANNING",
        isSample: true,
        description:
          "Sample conceptual petrol station project demonstrating the 21-stage lifecycle, BOQ estimation template, and 3D design studio integration.",
      },
    });

    for (const st of PROJECT_LIFECYCLE_STAGES) {
      await prisma.projectPhase.create({
        data: {
          projectId: sampleProject.id,
          stageNumber: st.stageNumber,
          name: st.name,
          departmentId: deptMap[st.deptCode],
          assignedUserId: st.stageNumber <= 7 ? founderUser.id : null,
          status: st.stageNumber < 7 ? "COMPLETED" : st.stageNumber === 7 ? "IN_PROGRESS" : "PENDING",
          approvalStatus: st.stageNumber < 7 ? "APPROVED" : "PENDING",
          comments:
            st.stageNumber <= 7
              ? "Sample stage entry for workflow demonstration."
              : "Awaiting progression.",
        },
      });
    }

    // Sample Conceptual 3D Design Revision
    await prisma.designRevision.create({
      data: {
        projectId: sampleProject.id,
        createdById: founderUser.id,
        title: "Modern Highway Canopy Concept v1 (Sample)",
        conceptStyle: "MODERN",
        revisionNumber: 1,
        approvalLabel: "CONCEPTUAL_DESIGN",
        isSample: true,
        configJson: JSON.stringify({
          canopyColor: "#0A1128",
          fasciaAccent: "#C8A24A",
          buildingFacade: "#E2E8F0",
          pavingColor: "#334155",
          lightingMode: "DAY",
          bayCount: 4,
          showLandscape: true,
          showSignage: true,
        }),
        customerNotes: "Conceptual 3D massing only. Not for construction.",
      },
    });

    // Sample Provisional BOQ Estimate (clearly marked provisional/unverified)
    await prisma.estimate.create({
      data: {
        estimateCode: "BOQ-SAMPLE-001",
        projectId: sampleProject.id,
        title: "Preliminary Conceptual BOQ Template (Sample — Provisional Rates)",
        overheadPct: 8,
        contingencyPct: 5,
        taxPct: 18,
        profitMarginPct: 10,
        status: "DRAFT",
        isSample: true,
        notes: "Provisional placeholder rates for estimation structure testing only. Must be verified by authorized estimators before commercial issue.",
        items: {
          create: [
            {
              category: "MATERIAL",
              itemCode: "CIVIL-01",
              description: "Site Grading, PCC & RCC Driveway Hardscape (Provisional)",
              unit: "Sq.Ft",
              quantity: 12000,
              unitRate: 240,
              rateSource: "Provisional Sample Reference (Requires Admin Verification)",
              isVerified: false,
            },
            {
              category: "CONTRACTOR",
              itemCode: "CANOPY-01",
              description: "PEB Structural Steel Canopy & ACP Fascia Cladding (Provisional)",
              unit: "Sq.Ft",
              quantity: 3200,
              unitRate: 950,
              rateSource: "Provisional Sample Reference (Requires Admin Verification)",
              isVerified: false,
            },
            {
              category: "MATERIAL",
              itemCode: "BLDG-01",
              description: "Sales Office & Customer Convenience Building Civil/MEP Shell (Provisional)",
              unit: "Sq.Ft",
              quantity: 1400,
              unitRate: 1850,
              rateSource: "Provisional Sample Reference (Requires Admin Verification)",
              isVerified: false,
            },
          ],
        },
      },
    });

    // Sample Compliance Checklist (clearly stating tracking ≠ regulatory approval)
    await prisma.complianceRecord.createMany({
      data: [
        {
          projectId: sampleProject.id,
          title: "PESO Explosive & Petroleum Storage Layout Approval (Tracked Item)",
          category: "STATUTORY_TRACKING",
          authority: "PESO (Authorized Licensed Consultant Submission Required)",
          status: "REQUIRED",
          notes: "Platform tracks document submission only. Must be prepared & filed by qualified petroleum engineering professionals.",
        },
        {
          projectId: sampleProject.id,
          title: "Fire & Safety NOC Documentation",
          category: "SAFETY_INSPECTION",
          authority: "State Fire Department",
          status: "REQUIRED",
          notes: "Tracking placeholder for authorized fire safety filing.",
        },
      ],
    });
  }

  // 8. Seed Default Chart of Accounts
  const defaultAccounts = [
    { code: "1010", name: "Cash & Operating Bank Account", accountType: "ASSET" },
    { code: "1200", name: "Accounts Receivable (Client Billings)", accountType: "ASSET" },
    { code: "2010", name: "Accounts Payable (Vendors & Contractors)", accountType: "LIABILITY" },
    { code: "3010", name: "Founder Capital & Retained Equity", accountType: "EQUITY" },
    { code: "4010", name: "Turnkey Project Revenue", accountType: "REVENUE" },
    { code: "5010", name: "Direct Construction & Material Cost", accountType: "EXPENSE" },
  ];
  for (const acc of defaultAccounts) {
    await prisma.account.upsert({
      where: { code: acc.code },
      update: {},
      create: acc,
    });
  }

  // 9. Seed Initial Knowledge & SOP Templates (Only APPROVED items publish as official company SOPs)
  const defaultSops = [
    {
      code: "SOP-ARCH-001",
      title: "Conceptual 3D Models vs. Construction-Ready Drawing Governance",
      category: "SOP",
      department: "Architecture & Design",
      content:
        "All 3D models created in the Design Studio must carry the CONCEPTUAL_DESIGN label until reviewed internally, verified by a licensed Engineer/Architect (design:verify), and formally approved before any construction issue.",
      status: "APPROVED",
      approvedById: founderUser.id,
    },
    {
      code: "SOP-PETROL-002",
      title: "Petrol Pump Site Assessment & Statutory Tracking Checklist",
      category: "CHECKLIST",
      department: "Engineering",
      content:
        "1. Verify highway ROW setback & plot dimensions. 2. Track PESO, Fire NOC, and NHAI/PWD filings in the Compliance module. 3. Never treat internal tracking as government approval.",
      status: "APPROVED",
      approvedById: founderUser.id,
    },
  ];
  for (const sop of defaultSops) {
    await prisma.knowledgeArticle.upsert({
      where: { code: sop.code },
      update: {},
      create: sop,
    });
  }

  // 10. Seed Additional Logical Sample Templates for 3D Comparison, CRM & Automation Testing
  const revCount = await prisma.designRevision.count();
  if (revCount < 2 && existingSampleProject) {
    await prisma.designRevision.create({
      data: {
        projectId: existingSampleProject.id,
        createdById: founderUser.id,
        title: "Highway 6-Bay EV-Ready Night Concept v2 (Sample)",
        conceptStyle: "HIGHWAY",
        revisionNumber: 2,
        approvalLabel: "UNDER_REVIEW",
        isSample: true,
        configJson: JSON.stringify({
          canopyColor: "#1E293B",
          fasciaAccent: "#F59E0B",
          buildingFacade: "#E2E8F0",
          pavingColor: "#334155",
          lightingMode: "NIGHT",
          bayCount: 6,
        }),
        customerNotes: "Conceptual 6-bay highway expansion with EV fast-charging zone.",
      },
    });
  }

  await prisma.enquiry.upsert({
    where: { referenceCode: "ENQ-SAMPLE-001" },
    update: {},
    create: {
      referenceCode: "ENQ-SAMPLE-001",
      contactName: "Sample NH-44 Fuel Outlet Investor",
      contactEmail: "investor.sample@example.com",
      contactPhone: "+91-9800000099",
      companyName: "Sample Mobility Retail (Demo)",
      category: "PETROL_PUMP",
      location: "NH-44 Highway Corridor (Sample)",
      plotAreaSqFt: 22000,
      estimatedBudget: 16500000,
      requirements: "Sample enquiry: 6-bay highway fuel station with C-Store, EV charging bay, and conceptual 3D + BOQ planning.",
      source: "QUOTE_WORKFLOW",
      status: "NEW",
    },
  });

  await prisma.inventoryItem.upsert({
    where: { sku: "SKU-PEB-STEEL-01" },
    update: {},
    create: {
      sku: "SKU-PEB-STEEL-01",
      name: "Structural Steel H-Beam Canopy Sections (Sample Ref)",
      category: "STEEL",
      unit: "MT",
      stockQty: 18,
      minLevel: 5,
      warehouse: "Central Warehouse",
    },
  });

  await prisma.asset.upsert({
    where: { assetCode: "AST-SAMPLE-01" },
    update: {},
    create: {
      assetCode: "AST-SAMPLE-01",
      name: "Total Station Digital Land Survey Unit (Sample)",
      assetType: "TOOL",
      status: "AVAILABLE",
    },
  });

  const ruleCount = await prisma.automationRule.count();
  if (ruleCount === 0) {
    await prisma.automationRule.create({
      data: {
        name: "Overdue Lifecycle Stage Escalation",
        triggerType: "DEADLINE_MISSED",
        actionJson: JSON.stringify({ description: "Notify Founder when any 21-stage project phase passes its deadline." }),
        isEnabled: true,
      },
    });
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
