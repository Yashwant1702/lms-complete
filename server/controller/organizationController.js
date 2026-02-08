import createError from "../utils/error.js"
import Organization from "../models/organizationModel.js"
import { v2 } from 'cloudinary'
import fs from 'fs/promises'

const hasCloudinaryConfig = Boolean(
    process.env.CLOUD_NAME &&
    (process.env.CLOUDINARY_API_KEY || process.env.API_KEY) &&
    (process.env.CLOUDINARY_API_SECRET || process.env.API_SECRET)
)

export const getOrganization = async(req, res, next) => {
    try {
        const organization = await Organization.getOrganization()
        res.status(200).json({
            success: true,
            organization
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const updateOrganization = async(req, res, next) => {
    try {
        const { name, themeColor, learningPolicy } = req.body

        const organization = await Organization.getOrganization()

        if (name) organization.name = name
        if (themeColor) organization.themeColor = themeColor
        if (learningPolicy) organization.learningPolicy = learningPolicy

        // Handle logo upload if file is provided
        if (req.file && hasCloudinaryConfig) {
            try {
                // Delete old logo if exists
                if (organization.logo && organization.logo.public_id) {
                    await v2.uploader.destroy(organization.logo.public_id)
                }

                const result = await v2.uploader.upload(req.file.path, {
                    resource_type: 'image',
                    folder: 'organization_logos'
                })

                organization.logo = {
                    public_id: result.public_id,
                    secure_url: result.secure_url
                }

                // Clean up local file
                await fs.unlink(req.file.path)
            } catch (error) {
                return next(createError(500, 'Error uploading logo'))
            }
        }

        await organization.save()

        res.status(200).json({
            success: true,
            message: "Organization updated successfully",
            organization
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}