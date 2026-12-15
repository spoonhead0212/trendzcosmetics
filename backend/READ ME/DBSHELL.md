use shop
db.products.find().pretty()                          // formatted output (default in newer mongosh)
db.products.find({ category: "skin-care" })          // filter
db.products.find({ productName: /aloe/i })           // regex search, case-insensitive
db.products.find({ price: { $gte: 10, $lte: 50 } })  // price range
db.products.find({}, { productName: 1, image: 1 })   // only show certain fields
db.products.find().limit(5)                          // first 5 only
db.products.find().sort({ price: -1 })               // highest price first
db.products.findOne()                                // just one document
db.products.countDocuments()                         // how many products