export interface AddressPayload {
  label: 'Home' | 'Office' | 'Other';
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  localGovernmentArea: string;
  landmark?: string;
  isDefault?: boolean;
}

export interface IUserAddress  extends AddressPayload {
  _id: string;
}

export interface AddressesResponse {
  status: string;
  results: number;
  data: {
    addresses: IUserAddress [];
  };
}