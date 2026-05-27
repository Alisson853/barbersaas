// Tipos gerados do schema Supabase
// Para regenerar: supabase gen types typescript --local > types/database.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      tenants: {
        Row: Tenant
        Insert: TenantInsert
        Update: TenantUpdate
      }
      profiles: {
        Row: Profile
        Insert: ProfileInsert
        Update: ProfileUpdate
      }
      barbers: {
        Row: Barber
        Insert: BarberInsert
        Update: BarberUpdate
      }
      services: {
        Row: Service
        Insert: ServiceInsert
        Update: ServiceUpdate
      }
      appointments: {
        Row: Appointment
        Insert: AppointmentInsert
        Update: AppointmentUpdate
      }
      customers: {
        Row: Customer
        Insert: CustomerInsert
        Update: CustomerUpdate
      }
      gallery: {
        Row: GalleryItem
        Insert: GalleryItemInsert
        Update: GalleryItemUpdate
      }
      subscriptions: {
        Row: Subscription
        Insert: SubscriptionInsert
        Update: SubscriptionUpdate
      }
      transactions: {
        Row: Transaction
        Insert: TransactionInsert
        Update: TransactionUpdate
      }
      webhook_logs: {
        Row: WebhookLog
        Insert: WebhookLogInsert
        Update: Partial<WebhookLog>
      }
    }
  }
}

// ── Tenant ────────────────────────────────────────────────────
export interface Tenant {
  id: string
  name: string
  slug: string
  email: string
  phone: string | null
  whatsapp: string | null
  address: string | null
  city: string | null
  logo_url: string | null
  hero_image: string | null
  primary_color: string
  tagline: string | null
  description: string | null
  instagram: string | null
  email_contact: string | null
  custom_domain: string | null
  about_title: string | null
  about_text: string | null
  about_image: string | null
  about_accent_image: string | null
  about_years: string | null
  google_client_id: string | null
  google_client_secret: string | null
  google_refresh_token: string | null
  google_calendar_id: string
  mp_access_token: string | null
  status: 'trial' | 'active' | 'suspended' | 'deleted'
  plan: 'free' | 'starter' | 'pro' | 'enterprise'
  notes_admin: string | null
  suspended_at: string | null
  trial_ends_at: string | null
  created_at: string
  updated_at: string
}
export type TenantInsert = Omit<Tenant, 'id' | 'created_at' | 'updated_at'>
export type TenantUpdate = Partial<TenantInsert>

// ── Profile ───────────────────────────────────────────────────
export interface Profile {
  id: string
  tenant_id: string | null
  role: 'superadmin' | 'admin' | 'customer'
  name: string | null
  phone: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}
export type ProfileInsert = Omit<Profile, 'created_at' | 'updated_at'>
export type ProfileUpdate = Partial<Omit<ProfileInsert, 'id'>>

// ── Barber ────────────────────────────────────────────────────
export interface Barber {
  id: string
  tenant_id: string
  name: string
  specialty: string | null
  bio: string | null
  photo: string | null
  active: boolean
  created_at: string
  updated_at: string
}
export type BarberInsert = Omit<Barber, 'id' | 'created_at' | 'updated_at'>
export type BarberUpdate = Partial<Omit<BarberInsert, 'tenant_id'>>

// ── Service ───────────────────────────────────────────────────
export interface Service {
  id: string
  tenant_id: string
  name: string
  description: string | null
  price: number
  duration: number
  active: boolean
  created_at: string
  updated_at: string
}
export type ServiceInsert = Omit<Service, 'id' | 'created_at' | 'updated_at'>
export type ServiceUpdate = Partial<Omit<ServiceInsert, 'tenant_id'>>

// ── Appointment ───────────────────────────────────────────────
export interface Appointment {
  id: string
  tenant_id: string
  code: string
  customer_id: string | null
  client_name: string
  client_phone: string
  client_email: string | null
  service_id: string | null
  service_name: string
  service_price: number
  barber_id: string | null
  barber_name: string
  date: string
  time: string
  notes: string | null
  status: 'confirmed' | 'completed' | 'cancelled' | 'no_show'
  google_event_id: string | null
  payment_id: string | null
  payment_status: 'not_required' | 'pending' | 'approved' | 'rejected' | 'cancelled'
  created_at: string
  updated_at: string
}
export type AppointmentInsert = Omit<Appointment, 'id' | 'created_at' | 'updated_at'>
export type AppointmentUpdate = Partial<Omit<AppointmentInsert, 'tenant_id'>>

// ── Customer ──────────────────────────────────────────────────
export interface Customer {
  id: string
  tenant_id: string
  name: string
  phone: string
  email: string | null
  notes: string | null
  created_at: string
  updated_at: string
}
export type CustomerInsert = Omit<Customer, 'id' | 'created_at' | 'updated_at'>
export type CustomerUpdate = Partial<Omit<CustomerInsert, 'tenant_id'>>

// ── Gallery ───────────────────────────────────────────────────
export interface GalleryItem {
  id: string
  tenant_id: string
  url: string
  caption: string | null
  display_order: number
  active: boolean
  created_at: string
}
export type GalleryItemInsert = Omit<GalleryItem, 'id' | 'created_at'>
export type GalleryItemUpdate = Partial<Omit<GalleryItemInsert, 'tenant_id'>>

// ── Subscription ──────────────────────────────────────────────
export interface Subscription {
  id: string
  tenant_id: string
  plan: 'free' | 'starter' | 'pro' | 'enterprise'
  status: 'active' | 'cancelled' | 'past_due' | 'trialing'
  payment_provider: string | null
  external_id: string | null
  current_period_start: string | null
  current_period_end: string | null
  cancel_at_period_end: boolean
  created_at: string
  updated_at: string
}
export type SubscriptionInsert = Omit<Subscription, 'id' | 'created_at' | 'updated_at'>
export type SubscriptionUpdate = Partial<Omit<SubscriptionInsert, 'tenant_id'>>

// ── Transaction ───────────────────────────────────────────────
export interface Transaction {
  id: string
  tenant_id: string
  appointment_id: string | null
  subscription_id: string | null
  amount: number
  currency: string
  method: string
  provider: string
  provider_payment_id: string | null
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'refunded'
  metadata: Json | null
  created_at: string
  updated_at: string
}
export type TransactionInsert = Omit<Transaction, 'id' | 'created_at' | 'updated_at'>
export type TransactionUpdate = Partial<Omit<TransactionInsert, 'tenant_id'>>

// ── Webhook Log ───────────────────────────────────────────────
export interface WebhookLog {
  id: string
  provider: string
  event_type: string | null
  payload: Json | null
  processed: boolean
  error: string | null
  created_at: string
}
export type WebhookLogInsert = Omit<WebhookLog, 'id' | 'created_at'>
