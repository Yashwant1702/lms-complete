import { Schema, model } from "mongoose";

const certificateTemplateSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    file: {
      public_id: { type: String, required: true },
      secure_url: { type: String, required: true },
    },
    fields: {
      learnerName: { x: Number, y: Number, size: Number },
      courseName: { x: Number, y: Number, size: Number },
      completionDate: { x: Number, y: Number, size: Number },
      certificateId: { x: Number, y: Number, size: Number },
    },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const CertificateTemplate = model(
  "CertificateTemplate",
  certificateTemplateSchema
);

export default CertificateTemplate;
