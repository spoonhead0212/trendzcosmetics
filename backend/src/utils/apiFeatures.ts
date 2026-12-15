import { Query } from 'mongoose';

class APIFeatures<T> {
    // TS TIP: '<T[], T>' queryString is an object whose property names are strings and whose values are of type unknown
    query: Query<T[], T>; // Model.find()
    queryString: Record<string, unknown>; //req.query

    constructor(query: Query<T[], T>, queryString: Record<string, unknown>) {
        this.query = query; // Model.find()
        this.queryString = queryString; //req.query
    }

    // FILTER
    filter() { 
        // URL TIP: ?price[gte]=50&price[lte]=200
        // FILTER
        // COLLECT DATA FROM THE QUERY
        const queryObj = { ...this.queryString }
        
        // DELETE ANY FIELD THAT IS EQUAL TO THE WHITELIST AND RETURN ONLY THE ONES EXCLUDED
        for (const field of ['page', 'sort', 'limit', 'fields', 'query', 'productName', 'select']) {
            delete queryObj[field];
        }
        //  READ THIS TO UNDERSTAND LINE 23 TO 25
        // We exclude those specific fields from queryObj because queryObj is passed directly into MongoDB's find() method as a filter query.

        // If you don't delete them, MongoDB will treat parameters like page, sort, or limit as actual database fields in your collection and try to look for documents that match them!

        // What happens if you DON'T delete them?
        // If a client sends this request:

        // Plaintext
        // GET /api/v1/products?category=skin-care&page=2&sort=price
        // Express parses this.queryString into:

        // JavaScript
        // {
        // category: 'skin-care',
        // page: '2',
        // sort: 'price'
        // }
        // If you pass that unmodified object straight into Product.find(queryObj):

        // JavaScript
        // // ❌ BROKEN: MongoDB tries to match these as literal database fields!
        // Product.find({
        // category: 'skin-care',
        // page: '2',     // Looking for a document where product.page === "2"
        // sort: 'price'   // Looking for a document where product.sort === "price"
        // })
        // Since your Product schema doesn't have fields named page or sort, MongoDB will return 0 results every time!

        // STRINGIFY THIS SO WE CAN USE THEM IN THE NEXT STEP
        let queryStr = JSON.stringify(queryObj)
        
        // MAKE THEM MONGOOSE READR BY ADDING $ TO CONDITIONS LIKE GT.GTE,LTE,LT
        queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`) // 1. assign it back
        
        // RUN THEM INTO DB
        this.query = this.query.find(JSON.parse(queryStr))

        return this
    }

    // SORT
    sort() {
        // URL TIP: ?sort=-price,-ratingsAverage
        // CHECK IF SORT IS USED IN REQ.QUERY
        const DEFAULT_SORT = 'createdAt'

        // CHANGE FROM { sort: '-price,-ratingsAverage' } TO THIS -price,-ratingsAverage
        const sort = this.queryString.sort ? (this.queryString.sort as string).split(',').join(' ') : DEFAULT_SORT
        
        // PASS TO DB. rememder .sort is a method 
        this.query = this.query.sort(sort)
        
        return this
    }

    // SELECT
    select() {
        // URL TIP: ?select=-price,-ratingsAverage
        const DEFAULT_SELECT = 'name price id image'
        const select = this.queryString.select ? (this.queryString.select as string).split(',').join(' ') : DEFAULT_SELECT
        
        this.query = this.query.select(select)
        
        return this
    }

    // FIELDS
    fields() {
        // URL TIP: ?fields=productName,price
        const DEFAULT_FIELDS = '-__v'
        const fields = this.queryString.fields ? (this.queryString.fields as string).split(',').join(' ') : DEFAULT_FIELDS
        this.query = this.query.select(fields)
        return this
    }

     // LEAN
    lean() {
        this.query.lean()
        return this
    }

    // PAGINATIONS
    pagination() {
        //  URL TIP: ?page=1&limit=10
        const DEFAULT_LIMIT = 12;
        const DEFAULT_PAGE = 1;

        // Safely fallback using || operator
        // remember these are not method they were set for calculations methon. .skip down there is the real method
        const page = parseInt(this.queryString.page as string, 12) || DEFAULT_PAGE;
        const limit = parseInt(this.queryString.limit as string, 12) || DEFAULT_LIMIT;

        // E.G PAGE=3 3-1=2. 2*10=20 SKIP=20
        const skip = (page - 1) * limit;

        // SKIP THE FIRST 20 PRODUCTS AND ONLY GIVE ME THE NEXT 10 PRODUCTS
        this.query = this.query.skip(skip).limit(limit);
        return this;
    }

}

export default APIFeatures