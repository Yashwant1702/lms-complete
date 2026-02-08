import createError from "../utils/error.js"
import User from '../models/userModel.js'
import bcryptjs from 'bcryptjs'
import { v2 } from 'cloudinary'
import fs from 'fs/promises'
import sendMail from "../utils/sendMail.js"
import crypto from 'crypto'

const hasCloudinaryConfig = Boolean(
    process.env.CLOUD_NAME &&
    (process.env.CLOUDINARY_API_KEY || process.env.API_KEY) &&
    (process.env.CLOUDINARY_API_SECRET || process.env.API_SECRET)
)

export const signup = async(req, res, next) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return next(createError(401, "All input fields required"));
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(401).json({ success: false, message: "Email already exists" });
        }

        const user = new User({
            name,
            email,
            password,
            avatar: {
                public_id: email,
                secure_url: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_640.png'
            }
        });

        try {
            await user.validate();
        } catch (error) {
            const validationErrors = [];
            for (const key in error.errors) {
                validationErrors.push(error.errors[key].message);
            }
            return res.status(400).json({ success: false, message: validationErrors.join(', ') });
        }

        if (req.file && hasCloudinaryConfig) {
            try {
                const result = await v2.uploader.upload(req.file.path, {
                    resource_type: 'image',
                    folder: 'lms',
                    width: 250,
                    height: 250,
                    gravity: 'faces',
                    crop: 'fill'
                })
                if (result) {
                    user.avatar.public_id = result.public_id
                    user.avatar.secure_url = result.secure_url

                    fs.rm(`uploads/${req.file.filename}`)
                }
            } catch (error) {
                return next(createError(500, error.message || "file not uploaded , plese try again"))
            }
        } else if (req.file) {
            fs.rm(`uploads/${req.file.filename}`)
        }

        await user.save();
        user.password = undefined;
        const token = await user.generateToken();
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        res.status(201).json({
            success: true,
            message: 'User created Successfully',
            user
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};


export const login = async(req, res, next) => {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return next(createError(401, "All input feilds is required"))
        }
        const userData = await User.findOne({ email }).select('+password')
        if (!userData) {
            return next(createError(404, "User this email is not found"))
        }
        const comparePassword = await bcryptjs.compare(password, userData.password)
        if (!comparePassword) {
            return next(createError(401, "Invalid email or password"))
        }
        const token = await userData.generateToken()
        userData.password = undefined
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })
        res.status(200).json({
            success: true,
            message: `Welcome back ${userData.name}`,
            userData
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const logout = (req, res, next) => {
    try {
        res.cookie('token', null, {
            httpOnly: true,
            maxAge: 0,
        })
        res.status(200).json({
            success: true,
            message: "User log out Successfully"
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getProfile = async(req, res, next) => {
    try {
        const userId = req.user.id
        const user = await User.findById(userId)
        res.status(200).json({
            success: true,
            message: 'User details',
            user
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const forgotPassword = async(req, res, next) => {
    const { email } = req.body
    if (!email) {
        return next(createError(400, "Email is required"))
    }
    const user = await User.findOne({ email })

    if (!user) {
        return next(createError(404, "User this email is not found"))
    }
    const resetToken = await user.generateResetToken()
    await user.save()
    const resetPasswordUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`

    const subject = "Reset Password";
    const message = `You can reset your password by clicking <a href="${encodeURI(resetPasswordUrl)}" target="_blank">Reset your password</a>. If the above link does not work for some reason, then copy-paste this link in a new tab: ${encodeURI(resetPasswordUrl)}. If you did not request this, kindly ignore.`;


    try {
        await sendMail(process.env.GMAIL_ID, email, subject, message)
        res.status(200).json({
            success: true,
            message: `Reset password email has been send to ${email} successfully`
        })
    } catch (error) {
        user.forgotPasswordToken = undefined
        user.forgotPasswordExpiry = undefined
        await user.save()
        return next(createError(500, error))
    }

}

export const resetPassword = async(req, res, next) => {
    try {
        const { resetToken } = req.params
        const { password } = req.body

        const forgotPasswordToken = await crypto.createHash('sha256').update(resetToken).digest('hex')

        const user = await User.findOne({
            forgotPasswordToken,
            forgotPasswordExpiry: { $gt: Date.now() }
        })

        if (!user) {
            return next(createError(400, "Token is invalid or expired, Please try again later"))
        }

        user.password = password
        user.forgotPasswordToken = undefined
        user.forgotPasswordExpiry = undefined
        await user.save()

        res.status(200).json({
            success: true,
            message: "password reset successfully"
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const changePassword = async(req, res, next) => {
    try {
        const { oldPassword, newPassword } = req.body
        const userId = req.user.id
        if (!oldPassword || !newPassword) {
            return next(createError(404, "All feilds are required"))
        }

        const user = await User.findById(userId).select('+password')
        if (!user) {
            return next(createError(400, "user does not exists"))
        }

        const comparePassword = await bcryptjs.compare(oldPassword, user.password)
        if (!comparePassword) {
            return next(createError(401, "Invalid old password"))
        }

        user.password = newPassword
        try {
            await user.validate();
        } catch (error) {
            const validationErrors = [];
            for (const key in error.errors) {
                validationErrors.push(error.errors[key].message);
            }
            return res.status(400).json({ success: false, message: validationErrors.join(', ') });
        }
        await user.save()

        user.password = undefined
        res.status(200).json({
            success: true,
            message: "password changed successfully"
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const updateProfile = async(req, res, next) => {
    try {
        const { name } = req.body
        const userId = req.user.id
        const user = await User.findById(userId)

        if (!name) {
            return next(createError(400, "name is required"))
        }
        if (!user) {
            return next(createError(400, "user does not exists"))
        }

        if (name) {
            user.name = name
        }

        if (req.file && hasCloudinaryConfig) {
            await v2.uploader.destroy(user.avatar.public_id, {
                resource_type: 'image'
            })
            try {
                const result = await v2.uploader.upload(req.file.path, {
                    resource_type: 'image',
                    folder: 'lms',
                    width: 250,
                    height: 250,
                    gravity: 'faces',
                    crop: 'fill'
                })
                if (result) {
                    user.avatar.public_id = result.public_id
                    user.avatar.secure_url = result.secure_url

                    fs.rm(`uploads/${req.file.filename}`)
                }
            } catch (error) {
                return next(createError(500, error.message || "file not uploaded , plese try again"))
            }
        } else if (req.file) {
            fs.rm(`uploads/${req.file.filename}`)
        }
        await user.save()
        res.status(200).json({
            success: true,
            message: "profile updated successfully"
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const deleteProfile = async(req, res, next) => {
    try {
        const userId = req.user.id
        const user = await User.findByIdAndDelete(userId)
        if (!user) {
            return next(createError(400, "user does not exists"))
        }
        if (
            hasCloudinaryConfig &&
            user &&
            user.avatar &&
            user.avatar.public_id
        ) {
            await v2.uploader.destroy(user.avatar.public_id, {
                resource_type: 'image'
            })
        }
        res.status(200).json({
            success: true,
            message: "profile deleted successfully"
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// ==================== ADMIN MANAGEMENT FUNCTIONS ====================

// ==================== ADMIN EXTRA FUNCTIONS ====================

// Create user by Admin / HR
export const createUser = async(req, res, next) => {
    try {
        const { name, email, password, role } = req.body

        if (!name || !email || !password) {
            return next(createError(400, "Name, email and password are required"))
        }

        const userExists = await User.findOne({ email })
        if (userExists) {
            return next(createError(400, "User already exists with this email"))
        }

        const user = new User({
            name,
            email,
            password,
            role: role || "USER",
            avatar: {
                public_id: email,
                secure_url: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_640.png"
            }
        })

        // Upload avatar if provided
        if (req.file && hasCloudinaryConfig) {
            try {
                const result = await v2.uploader.upload(req.file.path, {
                    resource_type: "image",
                    folder: "lms",
                    width: 250,
                    height: 250,
                    gravity: "faces",
                    crop: "fill"
                })

                if (result) {
                    user.avatar.public_id = result.public_id
                    user.avatar.secure_url = result.secure_url
                    await fs.rm(`uploads/${req.file.filename}`)
                }
            } catch (error) {
                return next(createError(500, "Avatar upload failed"))
            }
        } else if (req.file) {
            await fs.rm(`uploads/${req.file.filename}`)
        }

        await user.save()
        user.password = undefined

        res.status(201).json({
            success: true,
            message: "User created successfully by admin",
            user
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Get user statistics (Admin / HR)
export const getUserStats = async(req, res, next) => {
    try {
        const totalUsers = await User.countDocuments()
        const activeUsers = await User.countDocuments({ isActive: true })
        const inactiveUsers = await User.countDocuments({ isActive: false })

        const roleStats = await User.aggregate([{
            $group: {
                _id: "$role",
                count: { $sum: 1 }
            }
        }])

        res.status(200).json({
            success: true,
            message: "User statistics fetched successfully",
            data: {
                totalUsers,
                activeUsers,
                inactiveUsers,
                roles: roleStats
            }
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}


// Get all users (Admin/HR only)
export const getAllUsers = async(req, res, next) => {
    try {
        const { page = 1, limit = 10, role, isActive, search, organization } = req.query

        const query = {}

        if (role) query.role = role
        if (isActive !== undefined) query.isActive = isActive === 'true'
        if (organization) query.organization = organization
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ]
        }

        const users = await User.find(query)
            .select('-password')
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 })

        const total = await User.countDocuments(query)

        res.status(200).json({
            success: true,
            message: 'Users fetched successfully',
            data: users,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / limit)
            }
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Get user by ID (Admin/HR only)
export const getUserById = async(req, res, next) => {
    try {
        const { id } = req.params
        const user = await User.findById(id).select('-password')

        if (!user) {
            return next(createError(404, 'User not found'))
        }

        res.status(200).json({
            success: true,
            message: 'User fetched successfully',
            user
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Update user role (Super Admin/Admin only)
export const updateUserRole = async(req, res, next) => {
    try {
        const { id } = req.params
        const { role, department, jobTitle, permissions } = req.body

        const user = await User.findById(id)

        if (!user) {
            return next(createError(404, 'User not found'))
        }

        // Prevent changing SUPER_ADMIN role (only SUPER_ADMIN can change it)
        if (user.role === 'SUPER_ADMIN' && req.user.role !== 'SUPER_ADMIN') {
            return next(createError(403, 'Only Super Admin can modify Super Admin accounts'))
        }

        // Prevent demoting yourself if you're Super Admin
        if (req.user.role === 'SUPER_ADMIN' && id === req.user.id && role !== 'SUPER_ADMIN') {
            return next(createError(403, 'Cannot demote your own Super Admin account'))
        }

        if (role) user.role = role
        if (department !== undefined) user.department = department
        if (jobTitle !== undefined) user.jobTitle = jobTitle
        if (permissions) user.customPermissions = permissions

        // Assign default permissions for the new role
        await user.assignRolePermissions()

        await user.save()

        res.status(200).json({
            success: true,
            message: 'User role updated successfully',
            user: user.toObject({ transform: (doc) => { doc.password = undefined; return doc } })
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Deactivate user (Admin/HR only)
export const deactivateUser = async(req, res, next) => {
    try {
        const { id } = req.params

        const user = await User.findById(id)

        if (!user) {
            return next(createError(404, 'User not found'))
        }

        // Prevent deactivating Super Admin
        if (user.role === 'SUPER_ADMIN') {
            return next(createError(403, 'Cannot deactivate Super Admin account'))
        }

        // Prevent self-deactivation
        if (id === req.user.id) {
            return next(createError(403, 'Cannot deactivate your own account'))
        }

        user.isActive = false
        await user.save()

        res.status(200).json({
            success: true,
            message: 'User deactivated successfully'
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Activate user (Admin/HR only)
export const activateUser = async(req, res, next) => {
    try {
        const { id } = req.params

        const user = await User.findById(id)

        if (!user) {
            return next(createError(404, 'User not found'))
        }

        user.isActive = true
        await user.save()

        res.status(200).json({
            success: true,
            message: 'User activated successfully'
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Delete user permanently (Super Admin only)
export const deleteUser = async(req, res, next) => {
    try {
        const { id } = req.params

        const user = await User.findById(id)

        if (!user) {
            return next(createError(404, 'User not found'))
        }

        // Prevent deleting Super Admin
        if (user.role === 'SUPER_ADMIN') {
            return next(createError(403, 'Cannot delete Super Admin account'))
        }

        // Prevent self-deletion
        if (id === req.user.id) {
            return next(createError(403, 'Cannot delete your own account'))
        }

        // Delete avatar from cloudinary
        if (
            hasCloudinaryConfig &&
            user &&
            user.avatar &&
            user.avatar.public_id
        ) {
            await v2.uploader.destroy(user.avatar.public_id, {
                resource_type: 'image'
            })
        }

        await User.findByIdAndDelete(id)

        res.status(200).json({
            success: true,
            message: 'User deleted permanently'
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Bulk update users (Super Admin/Admin/HR only)
export const bulkUpdateUsers = async(req, res, next) => {
    try {
        const { userIds, updates } = req.body

        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return next(createError(400, 'User IDs are required'))
        }

        if (!updates || Object.keys(updates).length === 0) {
            return next(createError(400, 'At least one update field is required'))
        }

        // Prevent updating SUPER_ADMIN role through bulk update
        if (updates.role === 'SUPER_ADMIN' && req.user.role !== 'SUPER_ADMIN') {
            return next(createError(403, 'Only Super Admin can assign Super Admin role'))
        }

        const result = await User.updateMany({ _id: { $in: userIds } }, { $set: updates })

        res.status(200).json({
            success: true,
            message: `${result.modifiedCount} users updated successfully`,
            modifiedCount: result.modifiedCount
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}