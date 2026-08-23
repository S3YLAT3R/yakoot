/**
 * Database types.
 *
 * Hand-written to mirror supabase/migrations/. Once a Supabase project exists,
 * regenerate with:
 *
 *   pnpm dlx supabase gen types typescript --project-id <id> > lib/types/database.ts
 *
 * and delete this note. Keeping the shape identical to the generator's output
 * means that swap is a straight overwrite.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type MembershipRole = 'owner' | 'admin' | 'analyst' | 'client_viewer'
export type ClientStatus = 'prospect' | 'active' | 'paused' | 'offboarded'

export interface Database {
  public: {
    Tables: {
      organisations: {
        Row: {
          id: string
          name: string
          is_agency: boolean
          white_label_settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          is_agency?: boolean
          white_label_settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          is_agency?: boolean
          white_label_settings?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      memberships: {
        Row: {
          id: string
          org_id: string
          user_id: string
          role: MembershipRole
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          org_id: string
          user_id: string
          role: MembershipRole
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          org_id?: string
          user_id?: string
          role?: MembershipRole
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          id: string
          org_id: string
          actor_user_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          before: Json | null
          after: Json | null
          ip: string | null
          created_at: string
        }
        Insert: {
          id?: string
          org_id: string
          actor_user_id?: string | null
          action: string
          entity_type: string
          entity_id?: string | null
          before?: Json | null
          after?: Json | null
          ip?: string | null
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      clients: {
        Row: {
          id: string
          org_id: string
          legal_name: string
          trading_name: string | null
          nzbn: string | null
          primary_domain: string
          services: Json
          locations: Json
          target_customer: string | null
          avg_deal_value_nzd: number | null
          sales_cycle_days: number | null
          content_approver_name: string | null
          content_approver_email: string | null
          tracking_approver_name: string | null
          tracking_approver_email: string | null
          reporting_day: number
          status: ClientStatus
          discovery: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          org_id: string
          legal_name: string
          trading_name?: string | null
          nzbn?: string | null
          primary_domain: string
          services?: Json
          locations?: Json
          target_customer?: string | null
          avg_deal_value_nzd?: number | null
          sales_cycle_days?: number | null
          content_approver_name?: string | null
          content_approver_email?: string | null
          tracking_approver_name?: string | null
          tracking_approver_email?: string | null
          reporting_day?: number
          status?: ClientStatus
          discovery?: Json
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['clients']['Insert']>
        Relationships: []
      }
    }
    Views: Record<never, never>
    Functions: Record<never, never>
    Enums: {
      membership_role: MembershipRole
      client_status: ClientStatus
    }
    CompositeTypes: Record<never, never>
  }
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

export type ClientRow = Tables<'clients'>
export type OrganisationRow = Tables<'organisations'>
export type MembershipRow = Tables<'memberships'>
