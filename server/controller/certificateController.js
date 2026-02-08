import createError from "../utils/error.js"
import CertificateTemplate from "../models/certificateTemplateModel.js"
import Certificate from "../models/certificateModel.js"
import { v2 } from "cloudinary"
import fs from "fs/promises"
import path from "path"

export const uploadTemplate = async(req, res, next) => {
    try {
        const { name, fields, isActive } = req.body

        if (!name) {
            return next(createError(400, "Template name is required"))
        }

        if (!req.file) {
            return next(createError(400, "Template file is required"))
        }

        const ext = path.extname(req.file.originalname).toLowerCase()
        const resourceType = ext === '.pdf' ? 'raw' : 'image'

        const uploadResult = await v2.uploader.upload(req.file.path, {
            resource_type: resourceType,
            folder: "lms-certificate-templates"
        })

        const parsedFields = typeof fields === "string" ? JSON.parse(fields) : fields

        const template = await CertificateTemplate.create({
            name,
            file: {
                public_id: uploadResult.public_id,
                secure_url: uploadResult.secure_url
            },
            fields: parsedFields || {},
            isActive: isActive !== undefined ? Boolean(isActive) : false
        })

        if (template.isActive) {
            await CertificateTemplate.updateMany({ _id: { $ne: template._id } }, { $set: { isActive: false } })
        }

        await fs.rm(`uploads/${req.file.filename}`)

        res.status(201).json({
            success: true,
            message: "Template uploaded successfully",
            template
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getTemplates = async(_req, res, next) => {
    try {
        const templates = await CertificateTemplate.find({}).sort({ createdAt: -1 })
        res.status(200).json({
            success: true,
            message: "Templates fetched successfully",
            templates
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const activateTemplate = async(req, res, next) => {
    try {
        const { templateId } = req.params
        const template = await CertificateTemplate.findById(templateId)
        if (!template) {
            return next(createError(404, "Template not found"))
        }

        template.isActive = true
        await template.save()

        await CertificateTemplate.updateMany({ _id: { $ne: template._id } }, { $set: { isActive: false } })

        res.status(200).json({
            success: true,
            message: "Template activated",
            template
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const listMyCertificates = async(req, res, next) => {
    try {
        const userId = req.user.id
        const certificates = await Certificate.find({ user: userId })
            .populate("course", "title")
            .sort({ issuedAt: -1 })

        res.status(200).json({
            success: true,
            message: "Certificates fetched successfully",
            certificates
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getCertificateById = async(req, res, next) => {
    try {
        const { certificateId } = req.params
        const userId = req.user.id

        const certificate = await Certificate.findById(certificateId).populate("course", "title")
        if (!certificate) {
            return next(createError(404, "Certificate not found"))
        }

        if (certificate.user.toString() !== userId) {
            return next(createError(403, "Not authorized to view this certificate"))
        }

        res.status(200).json({
            success: true,
            message: "Certificate fetched successfully",
            certificate
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const downloadCertificate = async(req, res, next) => {
    try {
        const { certificateId } = req.params
        const userId = req.user.id

        const certificate = await Certificate.findById(certificateId)
        if (!certificate) {
            return next(createError(404, "Certificate not found"))
        }

        if (certificate.user.toString() !== userId) {
            return next(createError(403, "Not authorized to download this certificate"))
        }

        // Get the Cloudinary URL and convert it to use raw resource type for PDFs
        let certificateUrl = certificate.file.secure_url

        // Replace /image/upload/ with /raw/upload/ to force PDF download
        // This is needed because Cloudinary might have stored it as image type
        certificateUrl = certificateUrl.replace('/image/upload/', '/raw/upload/')

        // Also try with fl_attachment to force download
        certificateUrl = certificateUrl.replace('/upload/', '/upload/fl_attachment/')

        // Fetch the file from Cloudinary
        const response = await fetch(certificateUrl)
        if (!response.ok) {
            return next(createError(500, `Failed to fetch certificate file: ${response.statusText}`))
        }

        const buffer = await response.arrayBuffer()

        // Set proper headers for PDF download
        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader('Content-Disposition', `attachment; filename="certificate-${certificate.certificateId}.pdf"`)
        res.setHeader('Content-Length', buffer.byteLength)

        res.send(Buffer.from(buffer))
    } catch (error) {
        return next(createError(500, error.message))
    }
}