import Stripe from 'stripe';

const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || '';

// Initialize Stripe with API key
export const stripeClient = new Stripe(STRIPE_KEY);
