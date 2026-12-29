import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../error/catchAsync';
import Product from '../models/productModel';
import AppError from '../error/appError';
import { Cart } from '../models/cartModel';
import { assertInStock } from '../utils/stocks';

export const addToCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user?.id;

    const product = await Product.findById(productId);
    if (!product) {
        return next(new AppError('No product found with that ID', 404));
    }

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
        await assertInStock([{ product: productId, quantity }]);

        cart = await Cart.create({
            user: userId,
            cartItems: [{
                product: productId,
                quantity,
                price: product.price
            }]
        });
    } else {
        const itemIndex = cart.cartItems.findIndex(item => item.product.toString() === productId);

        if (itemIndex > -1) {
            const newQuantity = cart.cartItems[itemIndex].quantity + quantity;
            await assertInStock([{ product: productId, quantity: newQuantity }]);
            cart.cartItems[itemIndex].quantity = newQuantity;
        } else {
            await assertInStock([{ product: productId, quantity }]);
            cart.cartItems.push({ product: productId, quantity, price: product.price });
        }
    }

    await cart.save();

    const populatedCart = await Cart.findById(cart._id).populate({
        path: 'cartItems.product',
        select: 'productName image price stock'
    });

    res.status(200).json({
        status: 'success',
        message: 'Product added to cart successfully',
        numOfCartItems: populatedCart?.cartItems.length ?? 0,
        data: { populatedCart }
    });
});

// 2. Get Logged-In User's Cart
export const getLoggedUserCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const cart = await Cart.findOne({ user: req.user?.id }).populate({
        path: 'cartItems.product',
        select: 'productName image ratingsAverage'
    })

    // if (!cart) {
    //     return next(new AppError('There is no cart for this user yet', 404));
    // }
    if (!cart) {
        res.status(200).json({
            status: 'success',
            numOfCartItems: 0,
            data: {
                cart: {
                user: req.user?.id,
                cartItems: [],
                totalCartPrice: 0,
                },
            },
        });
        return
    }

    res.status(200).json({
        status: 'success',
        numOfCartItems: cart.cartItems.length,
        data: { cart }
    }); 
})

// 2. Get All Carts
export const getAllCarts = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    
    const carts = await Cart.find()
      .populate('user', 'name') // Optional: populate user details if referenced in your schema
      .populate('cartItems.product', '_id, productName')     // Optional: populate product details in the cart
      .sort({ createdAt: -1 })
      .lean();

    if (!carts) {
        return next(new AppError('No carts available yet', 404));
    }

    res.status(200).json({
        status: 'success',
        numOfCartItems: carts.length,
        data: { carts }
    }); 
})

export const increaseQuantity = catchAsync( async (req: Request, res: Response, next: NextFunction) => {
    // 1. FETCH PRODUCT ID
    const { productId } = req.body

    // 2. GET THE USER'S CART
    const userCart = await Cart.findOne({user: req.user?.id})
    
    // 3. THROW AN ERROR IF WE CANT FIND IT
    if (!userCart) {
        return next(new AppError('There is no cart for this user yet', 404));
    }

    // 4. FIND THE ITEM TO UPDATE
    const itemIndex = userCart.cartItems.findIndex(item => item.product.toString() === productId)

    // 5. THROW AN ERROR IF WE CAN'T FIND THE ITEM
    if (itemIndex === -1) {
        return next(
            new AppError('Product not found in cart', 404)
        );
    }

    // 6. INCREASE QUANTITY
    await assertInStock([
        { product: productId, quantity: userCart.cartItems[itemIndex].quantity + 1 },
    ]);
    userCart.cartItems[itemIndex].quantity += 1;

    // 7. SAVE CART
    await userCart.save();

    // 8. SEND RESPONSE
    res.status(200).json({
        status: 'success',
        message: 'Product quantity updated successfully',
        numOfCartItems: userCart.cartItems.length,
        data: {
            userCart
        }
    });

})

export const decreaseQuantity = catchAsync( async (req: Request, res: Response, next: NextFunction) => {
    // 1. FETCH PRODUCT ID
    const { productId } = req.body

    // 2. GET THE USER'S CART
    const userCart = await Cart.findOne({user: req.user?.id})
    
    // 3. THROW AN ERROR IF WE CANT FIND IT
    if (!userCart) {
        return next(new AppError('There is no cart for this user yet', 404));
    }

    // 4. FIND THE ITEM TO UPDATE
    const itemIndex = userCart.cartItems.findIndex(item => item.product.toString() === productId)

    // 5. THROW AN ERROR IF WE CAN'T FIND THE ITEM
    if (itemIndex === -1) {
        return next(
            new AppError('Product not found in cart', 404)
        );
    }

    // 6. DECREASE QUANTITY
    if (userCart.cartItems[itemIndex].quantity === 1) {
        return next(
            new AppError('Quantity cannot be less than 1', 400)
        );
    }

    userCart.cartItems[itemIndex].quantity -= 1;
    

    // 7. SAVE CART
    await userCart.save();

    // 8. SEND RESPONSE
    res.status(200).json({
        status: 'success',
        message: 'Product quantity updated successfully',
        numOfCartItems: userCart.cartItems.length,
        data: {
            userCart
        }
    });
})

export const deleteItem = catchAsync( async (req: Request, res: Response, next: NextFunction) => {

    // 1. GET THE USER'S CART
    let userCart = await Cart.findOne({user: req.user?.id})
    
    // 2. THROW AN ERROR IF WE CANT FIND IT
    if (!userCart) {
        return next(new AppError('There is no cart for this user yet', 404));
    }

    const check = userCart.cartItems.findIndex(item => item.product.toString() === req.params.productId)

    if (check === -1) {
        return next(new AppError('Cant find item', 404));
    }

    if (
        userCart.cartItems.length === 1) {
        await Cart.findByIdAndDelete(userCart?._id)

        res.status(200).json({
            status: 'success',
            message: 'Product removed from cart successfully',
            numOfCartItems: 0,
            data: null
        });

        return;
    }

    // 4. DELETE ITEM
    const itemList = userCart.cartItems.filter(item => item.product.toString() !== req.params.productId)

    // 5. ASSIGN THE REST
    userCart.cartItems = itemList
    
    // 6.SAVE NEW CHANGES
    await userCart.save()

    // 7. SEND RESPONSE
    res.status(200).json({
        status: 'success',
        message: 'Product removed from cart successfully',
        numOfCartItems: userCart.cartItems.length,
        data: null
    });
})

// 5. Clear Entire Cart
export const clearCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  await Cart.findOneAndDelete({ user: req.user?.id });

  // 204 No Content response
  res.status(204).json({
    status: 'success',
    data: null
  });
});