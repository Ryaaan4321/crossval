import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { DocumentModel } from '../modules/documents/document.model.js';
import { UserModel } from '../modules/users/user.model.js';
import { computeDocument } from '../modules/documents/document.calculation.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/crossval';

const MOCK_DOCUMENTS = [
  {
    title: 'Q3 Enterprise Software Development & Cloud Migration Proposal',
    customer: 'Acme Global Solutions Inc.',
    issueDate: '2026-08-01',
    status: 'finalized' as const,
    lineItems: [
      {
        description: 'Cloud Architecture & Kubernetes Infrastructure Migration',
        quantity: 3,
        unitPrice: 1250.0,
        discount: { type: 'percent' as const, value: 10 },
        taxPercent: 18,
      },
      {
        description: 'Custom API Gateway & Microservices Development (Phase 1)',
        quantity: 1,
        unitPrice: 4500.0,
        discount: { type: 'fixed' as const, value: 500 },
        taxPercent: 18,
      },
      {
        description: '24/7 Priority Support & SLA Maintenance Package (Annual)',
        quantity: 12,
        unitPrice: 350.0,
        taxPercent: 5,
      },
    ],
  },
  {
    title: 'Hardware Components & Precision Micro-Sensors Procurement Order',
    customer: 'Robotics & Automation Labs LLC',
    issueDate: '2026-08-10',
    status: 'draft' as const,
    lineItems: [
      {
        description: 'High-Precision Gyroscope Sensor Chip (Model GX-9000)',
        quantity: 150,
        unitPrice: 12.345,
        discount: { type: 'percent' as const, value: 5 },
        taxPercent: 12,
      },
      {
        description: 'Custom Printed Circuit Board (PCB) Fabrication Batch',
        quantity: 25,
        unitPrice: 88.99,
        discount: { type: 'fixed' as const, value: 200 },
        taxPercent: 18,
      },
      {
        description: 'Freight Delivery & Expedited Express Logistics Fee',
        quantity: 1,
        unitPrice: 150.0,
        discount: { type: 'fixed' as const, value: 150 },
        taxPercent: 0,
      },
    ],
  },
  {
    title: 'Non-Profit Educational Workshop & Software Licenses Grant',
    customer: 'Open Technology Foundation',
    issueDate: '2026-07-15',
    status: 'finalized' as const,
    lineItems: [
      {
        description: 'Developer BootCamp Training Seats (Cohort 2026)',
        quantity: 10,
        unitPrice: 499.0,
        discount: { type: 'percent' as const, value: 100 },
        taxPercent: 0,
      },
      {
        description: 'Cloud Sandbox Credit Allowance (1-Year Access)',
        quantity: 10,
        unitPrice: 100.0,
        discount: { type: 'percent' as const, value: 50 },
        taxPercent: 0,
      },
    ],
  },
  {
    title: 'Bulk Packaging Materials & Custom Branded Boxes Supply',
    customer: 'Vanguard Goods & Logistics Co.',
    issueDate: '2026-08-11',
    status: 'draft' as const,
    lineItems: [
      {
        description: 'Heavy Duty Corrugated Shipping Boxes (Medium 14x10x6)',
        quantity: 500,
        unitPrice: 2.15,
        discount: { type: 'percent' as const, value: 15 },
        taxPercent: 8.5,
      },
      {
        description: 'Biodegradable Bubble Wrap Cushioning Roll (500ft)',
        quantity: 40,
        unitPrice: 34.5,
        discount: { type: 'fixed' as const, value: 100 },
        taxPercent: 8.5,
      },
    ],
  },
  {
    title: 'Monthly Strategic Retainer & Legal Compliance Audit — August 2026',
    customer: 'Horizon FinTech Partners',
    issueDate: '2026-08-01',
    status: 'finalized' as const,
    lineItems: [
      {
        description: 'Senior Financial Compliance Advisory Hours',
        quantity: 20,
        unitPrice: 250.0,
        discount: { type: 'percent' as const, value: 5 },
        taxPercent: 18,
      },
      {
        description: 'Quarterly Regulatory Risk Assessment & Reporting',
        quantity: 1,
        unitPrice: 2500.0,
        discount: { type: 'fixed' as const, value: 250 },
        taxPercent: 18,
      },
    ],
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);

    const firstUser = await UserModel.findOne();
    if (!firstUser) {
      logger.error('No user found in database. Please signup via frontend or API first.');
      process.exit(1);
    }

    const userId = firstUser._id.toString();

    const createdDocs = [];
    for (const docData of MOCK_DOCUMENTS) {
      const { lineItems, totals } = computeDocument(docData.lineItems);
      const newDoc = await DocumentModel.create({
        userId,
        title: docData.title,
        customer: docData.customer,
        issueDate: docData.issueDate,
        status: docData.status,
        lineItems,
        totals,
      });
      createdDocs.push(newDoc);
    }

    logger.info(`Successfully seeded ${createdDocs.length} documents for user ${firstUser.email}`);
    process.exit(0);
  } catch (err) {
    logger.error('Seeding error', err);
    process.exit(1);
  }
}

seed();
