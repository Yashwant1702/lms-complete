import { Schema, model } from "mongoose";

const organizationSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Organization name is required'],
        trim: true
    },
    logo: {
        public_id: {
            type: String
        },
        secure_url: {
            type: String
        }
    },
    themeColor: {
        type: String,
        default: '#3B82F6' // Default blue color
    },
    learningPolicy: {
        type: String,
        default: 'Default learning policy for the organization'
    }
}, { timestamps: true });

// Ensure only one organization document exists
organizationSchema.statics.getOrganization = async function() {
    let org = await this.findOne();
    if (!org) {
        org = await this.create({
            name: 'Default Organization',
            learningPolicy: 'Default learning policy for the organization'
        });
    }
    return org;
};

const Organization = model('Organization', organizationSchema);

export default Organization;