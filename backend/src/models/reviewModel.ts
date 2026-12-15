import mongoose, {Document, Query, Types} from 'mongoose'
import Product from './productModel.js'

interface IReview extends Document {
    review: string,
    rating: number,
    createdAt: Date,
    product: Types.ObjectId,
    user: Types.ObjectId
}

const reviewSchema = new mongoose.Schema<IReview>({
    review: {
        type: String,
        required: [true, 'Review cannot be empty'],
        min: [10, 'ratings must be longer than 10 letters'],
        max: [50, 'ratings must not be longer than 50 letters']
    },
    rating: {
        type: Number,
        min: 1,
        max: 5
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: [true, 'review must belong to a product']
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'review must belong to a user']
    }
},{
    toJSON: {virtuals: true},
    toObject: {virtuals: true}
})


reviewSchema.index({product: 1, user: 1}, {unique: true})

reviewSchema.statics.calAvgRatings = async function(productId) { //THIS RUNS ON THE ENTIRE REVIEW COLLECTION
    const stats = await this.aggregate([
        // RETURN ONLY THE REVIEWS WITH THIS ID (PRODUCTID)
        {
            $match: {product: new mongoose.Types.ObjectId(productId)}
        },
        // GROUP THEM BY THE FIELD (PRODUCT). THIS RETURNS A SINFLE OBJECT DATA AFTER CALCULATION
        {
            $group: {
                _id: "$product", //MIND YOU, YOU CAN GROUP IT WITH ANY FIELD. BUT THESE GUYS HAVE THE SAME ID SHA
                ratingLength: {$sum: 1},
                RatingAvg: {$avg: '$rating'}
            }
        }
    ])


    if (stats.length > 0 ) {
        await Product.findByIdAndUpdate(productId, {
            ratingAverage: stats[0].RatingAvg,  
            ratingQuantity: stats[0].ratingLength
        })
    } else {
        await Product.findByIdAndUpdate(productId, {
            ratingAverage: 4.5,  
            ratingQuantity: 0
        })
    }
}

// 1. Define the interface for your Review Model Statics
interface IReviewModel extends mongoose.Model<IReview> {
    calAvgRatings(productId: mongoose.Types.ObjectId): Promise<void>;
}

// 2. Your post-save middleware hook
reviewSchema.post('save', async function (this: IReview) {
    // TIP!!
    // When you are inside a Mongoose middleware hook, this is your individual document. By typing this.constructor, you are breaking out of your single document's walls and grabbing a direct handle to the entire Mongoose Model.
    const Model = this.constructor as IReviewModel;
    await Model.calAvgRatings(this.product);
});

reviewSchema.post(/^findOneAnd/, async function(doc) {
    if (doc) {
        const Model = doc.constructor
        await Model.calAvgRatings(doc.product)
    }
})

reviewSchema.pre(/^find/, async function(this: Query<unknown, IReview>) {
    this.populate({
        path: 'product', //lowercase to match schema field name
        select: 'productName'
    }).populate({
        path: 'user', //lowercase to match schema field name
        select: 'name'
    })
})

const Review = mongoose.model<IReview>('Review', reviewSchema)

reviewSchema.pre(/^find/, async function(this: Query<unknown, IReview>) {
    this.populate({
        path: 'product', //lowercase to match schema field name
        select: 'productName'
    }).populate({
        path: 'user', //lowercase to match schema field name
        select: 'name'
    })
})







export default Review