import * as fs from 'node:fs'
import path from 'path';
import { connectDB } from '../config/db.js'
import Product from '../models/productModel.js'
// import User from '../models/userModel.js'
// import Review from '../models/reviewModel.js';


connectDB()

// READ JSON FILE
const products = JSON.parse(fs.readFileSync(path.join(__dirname, './product.json'), 'utf-8'))
// const users = JSON.parse(fs.readFileSync(path.join(__dirname, './user.json'), 'utf-8'))
// const reviews = JSON.parse(fs.readFileSync(path.join(__dirname, './review.json'), 'utf-8'))

// IMPORT COLLECTION
const importCollection = async () => {
    try {
        // await Product.create(products)
        // await User.create(users, {validateBeforeSave: false})
        // await Review.create(reviews)
        console.log(`COLLECTION IMPORTED SUCCESSFULLY ✅`);
    } catch (error) {
        console.error(`CAN'T IMPORT COLLECTION DUE TO ERROR 💩:`, error);
    }
}

// DELETE ALL DATA FROM COLLECTION
const deleteCollection = async () => {
    try {
        // await Product.deleteMany()
        // await Review.deleteMany()
        // await User.deleteMany()
        console.log(`COLLECTION DELETED SUCCESSFULLY 🗑️`);
    } catch (error) {
        console.error(`CAN'T DELETE ALL COLLECTION DUE TO ERROR 💩:`, error);
    }

}

const input = process.argv
const importCommand = '--import'
const deleteCommand = '--delete'

const run = async () => {
    if (input[2] === importCommand) {
        await importCollection()
    } else if (input[2] === deleteCommand) {
        await deleteCollection()
    }
    process.exit()
}

run()







