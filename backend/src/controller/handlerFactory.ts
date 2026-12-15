import { Model as MongooseModel, PopulateOptions } from 'mongoose'
import { Request, Response, NextFunction } from "express";
import { catchAsync } from '../error/catchAsync';
import AppError from '../error/appError';
import APIFeatures from '../utils/apiFeatures';
import { filterObj } from '../helperFunc/func';


// USING MIDDLWARE TO PREFILL BEFORE SENDING REQUEST JUST INCASE THE USER REFUSE TO
export const topProducts = (req:Request, res:Response, next: NextFunction) => {
    // req.query.limit = '5'
    // req.query.sort = '-price'
    req.query.fields = 'productName,price'
    next()
}

  // let filter = {};
    // if (req.params.productId) filter = {product: req.params.productId}
    // 👆👆👆👆 INCASE OF A DEFLECTED ROUTE IF THERE IS ANY IT CAN WORK ACCORDINGLY USING THE FILTER
export const getAll = <T>(Model: MongooseModel<T>) => 
    catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const features = new APIFeatures(Model.find(), req.query)
    .filter()
    .sort()
    .fields()
    .pagination()
    .lean()

    // THE LENGTH OF THE RETURNED RESULT
    const total = await Model.countDocuments(
      features.query.getFilter()
    );

    // Fetch only the products for the requested page
    const data = await features.query;
    
    // CURRENT PAGE
    const currentPage =
      parseInt(req.query.page as string, 10) || 1;

    const limit =
    parseInt(req.query.limit as string, 10) || 10;

    res.status(200).json({
      status: "success",
      total,
      results: data.length,
      currentPage,
      totalPages: Math.ceil(total / limit),
      data,
    });
})

export const getOne = <T>(Model: MongooseModel<T>, populateOptions?: PopulateOptions) => 
    catchAsync(async (req: Request, res:Response, next: NextFunction) => {

        let query = Model.findById(req.params.id)
        if(populateOptions) query = Model.findById(req.params.id).populate(populateOptions)
        const doc = await query

        if (!doc) {
            return next(new AppError('No product found with that ID', 404))
        }
        
        res.status(201).json({
            status: 'success',
            data: {
                doc
            }
        }
    )
})

export const addNewReview = <T>(
  Model: MongooseModel<T>,
  ...allowedFields: string[]
) =>
  catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        
      const filteredFields = filterObj(
        req.body,
        ...allowedFields
      ) as Partial<T>;

      const doc = await Model.create(filteredFields);

      if (!doc) {
        return next(
          new AppError(
            "New Product does not meet all requirements",
            404
          )
        );
      }

      res.status(201).json({
        status: "success",
        data: {
          doc,
        },
      });
    }
);

export const updateOne = <T>(Model: MongooseModel<T> , ...allowedFields: string[]) =>
  catchAsync(
    async (
      req: Request,
      res: Response,
      next: NextFunction
    ) => {
      // Only keep fields that are allowed to be updated
      const filteredFields = filterObj(
        req.body,
        ...allowedFields
      );

      if (req.file) {
          const categoryFolder = req.body.category
          .toLowerCase()
          .replace(/\s+/g, "-");

          const productName = req.body.productName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9 -]/g, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-");

          filteredFields.image =
          `/images/products/${categoryFolder}/${productName}.jpg`;
      }


      // Find and update the document
      const doc = await Model.findByIdAndUpdate(
        req.params.id,
        filteredFields,
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

      // Document doesn't exist
      if (!doc) {
        return next(
          new AppError("No document found with that ID", 404)
        );
      }

      res.status(200).json({
        status: "success",
        data: {
          doc,
        },
      });
    }
);

export const deleteOne = <T>(Model: MongooseModel<T>) => 
    catchAsync( async (req: Request, res: Response, next: NextFunction) => {
        const doc = await Model.findByIdAndDelete(req.params.id)

        res.status(200).json({
            status: 'success',
            data: {
                doc
            }
        }
    )
})


export const searchItems = <T>(Model: MongooseModel<T>) =>
  catchAsync( async (req: Request, res: Response, next: NextFunction) => {
    const { productName } = req.query;

    if (typeof productName !== "string" || !productName.trim()) {
      return next(new AppError("Enter a valid product name", 400));
    }

    const products = await Model.find({
      productName: {
        $regex: productName.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      },
    }).limit(3).lean();

    res.status(200).json({
      status: "success",
      results: products.length,
      data: products,
    });
  }
);

export const searchUsers = <T>(Model: MongooseModel<T>) =>
  catchAsync( async (req: Request, res: Response, next: NextFunction) => {
    const { name } = req.query;

    if (typeof name !== "string" || !name.trim()) {
      return next(new AppError("Enter a valid product name", 400));
    }

    const username = await Model.find({
      name: {
        $regex: name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      },
    }).limit(8).lean();

    res.status(200).json({
      status: "success",
      results: username.length,
      data: username,
    });
  }
);

export const getNewArrival = <T>(Model: MongooseModel<T>) =>
  catchAsync( async (req: Request, res: Response, next: NextFunction) => {
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

    const newArrivals = await Model.find({
      createdAt: { $gte: sixtyDaysAgo }, // Only items added in the last 30 days
    })
    .sort({ createdAt: -1 })
    .lean();

    if (!newArrivals) {
      return next(new AppError("No new product found", 404));
    }

    res.status(200).json({
      status: "success",
      size: newArrivals.length,
      data: newArrivals,
    });
  }
)

