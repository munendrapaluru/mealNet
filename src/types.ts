export type UserRole = 'hero' | 'restaurant';

export interface User {
  id: string;
  name: string;
  emailOrPhone: string;
  email?: string;
  password?: string;
  role: UserRole;
}

export interface FoodDonation {
  id: string;
  foodDetails: string;
  quantity: string;
  location: string;
  pickupInstructions?: string;
  pickupBy?: string;
  timestamp: string;
  date: string;
  safetyIndicator: {
    label: string;
    color: 'green' | 'yellow' | 'red';
  };
}
