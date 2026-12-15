import crypto from 'crypto'
// this is a built in node module so no need for installation
import { Query } from 'mongoose'
import mongoose, {Schema, Document} from "mongoose";
import validator from 'validator';
import bcrypt from 'bcrypt'

export interface IUser extends Document {
    id: string,
    name: string,
    email: string,
    role: 'admin' | 'user' | 'shop-admin',
    active: boolean,
    photo: string,
    password: string,
    passwordConfirm: string | undefined,
    comparePassword(
    candidatePassword: string,
    userPassword: string
    ): Promise<boolean>,
    passwordChangedAt?: Date,
    // changedPasswordAfter(JWTTimestamp: number | undefined): boolean,
    passwordResetToken: string | undefined,
    passwordResetExpires: Date | undefined,
    createPasswordResetToken(): string
}

const userSchema = new Schema<IUser>({
    name: {
        type: String,
        required: [true, 'User must have a name'],
        min: [5, 'Name must not be less than 5 characters'],
        max: [15, 'Name must not be more than 15 characters'],
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: [true, 'User must have an email'],
        unique: true,
        trim: true,
        lowercase: true,
        validate: {
            validator: (val: string) => {
                return validator.isEmail(val)
            },
            message: 'Please provide a valid gmail address'
        }
    },
    role: {
        type: String,
        default: 'user',
        enum: ['admin', 'user', 'shop-admin']
    },
    active: {
        type: Boolean,
        default: true,
        select: false
    },
    photo: {
        type: String,
        default: 'default.png'
    },
    password: {
        type: String,
        required: [true, 'please provide a password'],
        select: false
    },
    passwordConfirm: {
        type: String,
        required: [true, 'Please confirm password'],
        validate: function(el) {
            return el === this.password
        },
        message: 'Passwords does not match'
    },
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date
},{ 
    toJSON: {virtuals: true}, 
    toObject: {virtuals: true },
    timestamps: true,
})

userSchema.virtual('reviews', {
    ref: 'Review',
    foreignField: 'user',
    localField: '_id'
})

// TIP: User.create() (Triggers pre('save'))
// POST /signup or POST /users
userSchema.pre('save', async function() {
    // ONLY RUN IF PASSWORD WAS MODIFIED IF NOT RETURN
    if (!this.isModified('password')) return 

    // HASH THE PASSWORD WITH THE COST OF 12
    this.password = await bcrypt.hash(this.password, 12)

    // DELETE THIS FIELD
    this.passwordConfirm = undefined

})

userSchema.methods.comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
    return await bcrypt.compare(password, hashedPassword)
}

userSchema.methods.createPasswordResetToken = function() {

    // GENERATE RESET TOKEN
    const resetToken = crypto.randomBytes(32).toString('hex')

    // TOKEN HASHED AND SET BUT NOT SAVED TO DB YET
    this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex')

    // PASSWORD EXPIRES AFTER 10 MINUTE
    this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

    // RETURN THE UNHASHED PASSWORD
    return resetToken
}

// CREATING MONGOOSE USER MODEL
const User = mongoose.model<IUser>('User', userSchema)

export default User