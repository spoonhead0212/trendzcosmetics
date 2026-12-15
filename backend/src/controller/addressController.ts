
import { Response, Request, NextFunction } from 'express';
import Address from '../models/addressModel';
import AppError from '../error/appError';
import { catchAsync } from '../error/catchAsync';
import { filterObj } from '../helperFunc/func';

export const createAddress = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const userId = req.user?.id

  const {
    label,
    recipientName,
    phone,
    street,
    city,
    state,
    localGovernmentArea,
    landmark,
    isDefault,
  } = req.body;

  // Check whether this customer already has an address
  const addressCount = await Address.countDocuments({
    user: userId,
  });

  // First address automatically becomes default
  const shouldBeDefault = isDefault || addressCount === 0;

  // Create the address
  const address = await Address.create({
    user: userId,
    label,
    recipientName,
    phone,
    street,
    city,
    state,
    localGovernmentArea,
    landmark,
    isDefault: shouldBeDefault,
  });

  // If this is the new default, remove default status
  // from all the customer's other addresses
  if (shouldBeDefault) {
    await Address.updateMany(
      {
        user: userId,
        _id: { $ne: address._id },
      },
      {
        $set: { isDefault: false },
      }
    );
  }

  res.status(201).json({
    status: 'success',
    data: {
      address,
    },
  });
});

export const getMyAddresses = catchAsync(async (req, res, next) => {
  const addresses = await Address.find({
    user: req.user?.id,
  }).sort({ isDefault: -1, createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: addresses.length,
    data: {
      addresses,
    },
  });
});

export const updateAddress = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const addressId = req.params.id;

  // 1. Filter out unwanted/unallowed fields from req.body
  const filteredBody = filterObj(
    req.body,
    'label',
    'recipientName',
    'phone',
    'address',
    'city',
    'state',
    'localGovernmentArea',
    'landmark',
    'isDefault'
  );

  // 2. Find the address and ensure it belongs to the logged-in user
  const address = await Address.findOne({ _id: addressId, user: userId });

  if (!address) {
    return next(new AppError('No address found with that ID', 404));
  }

  // 3. If setting this address as default, remove default status from others first
  if (filteredBody.isDefault === true) {
    await Address.updateMany(
      { user: userId, _id: { $ne: addressId } },
      { $set: { isDefault: false } }
    );
  }

  // 4. Update address with the filtered fields securely
  Object.keys(filteredBody).forEach((field) => {
    (address as any)[field] = filteredBody[field];
  });

  await address.save();

  res.status(200).json({
    status: 'success',
    data: {
      address,
    },
  });
});

export const deleteAddress = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const addressId = req.params.id;

  // Find and delete ensuring it belongs to the logged-in user
  const address = await Address.findOneAndDelete({ _id: addressId, user: userId });

  if (!address) {
    return next(new AppError('No address found with that ID', 404));
  }

  // If the deleted address was default, make the most recent remaining address default
  if (address.isDefault) {
    const nextAddress = await Address.findOne({ user: userId }).sort({ createdAt: -1 });
    if (nextAddress) {
      nextAddress.isDefault = true;
      await nextAddress.save();
    }
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});