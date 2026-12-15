import mongoose, {Document, Schema, Query} from 'mongoose'
import slugify from 'slugify'

export interface IProduct extends Document {
    productName: string,
    category: 'skin care' | 'make up' | 'hair care' | 'fragrance',
    ratingAverage: number,
    ratingQuantity: number,
    price: number,
    image: string,
    slug: string,
    unreleased?: boolean,
    createdAt: Date,
    updatedAt: Date,
}

// CREATE A SCHEMA FOR PRODUCTS
const productSchema = new Schema<IProduct>({
    productName: {
        type: String,
        required: [true, 'A product must have a name'],
        unique: true,
        trim: true,
    },
    category: {
        type: String,
        required: [true, 'A product must have a category'],
        trim: true,
        enum: {
            values: ['skin care', 'make up', 'hair care', 'fragrance'],
            message: 'No Such Category'
        },
    },
    ratingAverage: {
        type: Number,
        default: 4.5,
        min: [1, 'Rating must be above 1.0'],
        max: [5, 'Rating must not be above 5'],
    },
    ratingQuantity: {
        type: Number,
        default: 0
    },
    price: {
        type: Number,
        required: [true, 'Product must have a price'],
    },
    image: {
        type: String,
    },
    slug: {
        type: String
    },
    unreleased: {
        type: Boolean,
    }
},{ 
    toJSON: {virtuals: true}, 
    toObject: {virtuals: true },
    timestamps: true,
})

// productSchema.index({
//     price: 1,
//     category: 1,
// })

// const discount = (amount: number, price: number) => {
//     return price / 100 * amount
// }

// THIS IS NOT SAVED IN THE DB IS IT COMPUTED ON THE FLY
// productSchema.virtual('discountedPrice').get(function(this: IProduct) {
//     return this.price - discount(10, this.price)
// })

// DOING IT THIS WAY DOES NOT REQUIRE A SCHEMA
// 1. anytime a product is called it creates a field called 'review'
// 2. find the Review Model, and into every review field called "product"
// 3. if the review carries the ID that belongs to this product
// 4. it brings it back to this particular product then insert it into the "review" field created at number 1 (like thats for me)
// 5. remember to use .populate(reviews) in the getAllProduct or getASingleProduct to show the field

productSchema.index({ category: 1, price: 1 });

productSchema.virtual('reviews', {
    ref: 'Review',
    foreignField: 'product',
    localField: '_id'
})

// THIS MODIFIES THE DB
// THIS RUNS BEFORE ANY MONGOOSE OPERATION
productSchema.pre('save', async function(this: IProduct) {
    this.slug = slugify(this.productName, {lower: true})
})

// PRE RUNS ONLY ON POST, PATCH, PUT REQUEST
productSchema.pre("save", async function (this: IProduct) {
if (!this.image) {
    const slugName = this.productName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9 -]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const categoryFolder = this.category
      .toLowerCase()
      .replace(/\s+/g, "-");

    this.image = `/images/products/${categoryFolder}/${slugName}.jpg`;
  }
});

// THIS RUNS ON ANY MONGOOSE OPERATION THAT STARTS WITH FIND
productSchema.pre(/^find/, async function(this: Query<any, any>) {
    this.find({unreleased: {$ne: true}})
})

productSchema.post(/^find/, async function(this: Query<any, any> & { start: number }) {
    console.log(`Query took ${Date.now() - this.start} milliseconds`);
})

// AGGREGATION MIDDLEWARE
// THIS WILL RUN WHEN YOUR CONTROLLER RUNS AN AGGREGATETION PIPELINE IT PUTS THIS IN FIRST BEFORE RUNNING YOUR CONTROLLER
productSchema.pre('aggregate', function() {
    this.pipeline().unshift({ $match: { unreleased: {$ne: true}}});
})

// CREATING MONGOOSE PRODUCT MODEL
const Product = mongoose.model<IProduct>('Product', productSchema)

export default Product
