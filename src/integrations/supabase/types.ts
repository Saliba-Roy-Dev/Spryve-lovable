export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          actor: string
          created_at: string
          id: string
          metadata: Json | null
          subject_id: string
          subject_type: string
        }
        Insert: {
          action: string
          actor: string
          created_at?: string
          id?: string
          metadata?: Json | null
          subject_id: string
          subject_type: string
        }
        Update: {
          action?: string
          actor?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          subject_id?: string
          subject_type?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          metadata: Json | null
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string
          created_by: string | null
          role: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          role?: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          role?: Database["public"]["Enums"]["admin_role"]
          user_id?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string
          duration_ms: number | null
          element_id: string | null
          event_type: string
          id: string
          page_path: string
          referrer: string | null
          session_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          duration_ms?: number | null
          element_id?: string | null
          event_type: string
          id?: string
          page_path: string
          referrer?: string | null
          session_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          duration_ms?: number | null
          element_id?: string | null
          event_type?: string
          id?: string
          page_path?: string
          referrer?: string | null
          session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      banners: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          link: string | null
          logo_url: string
          logo_url_dark: string | null
          logo_url_light: string | null
          name: string | null
          priority: number
          type: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          link?: string | null
          logo_url: string
          logo_url_dark?: string | null
          logo_url_light?: string | null
          name?: string | null
          priority?: number
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          link?: string | null
          logo_url?: string
          logo_url_dark?: string | null
          logo_url_light?: string | null
          name?: string | null
          priority?: number
          type?: string
        }
        Relationships: []
      }
      coming_soon_features: {
        Row: {
          created_at: string
          description: string
          detailed_description: string | null
          icon: string
          id: string
          is_active: boolean
          priority: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description: string
          detailed_description?: string | null
          icon: string
          id?: string
          is_active?: boolean
          priority?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          detailed_description?: string | null
          icon?: string
          id?: string
          is_active?: boolean
          priority?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled: boolean
          id: string
          ip: unknown
          message: string
          name: string
          source: string | null
          subject: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          ip?: unknown
          message: string
          name: string
          source?: string | null
          subject?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          ip?: unknown
          message?: string
          name?: string
          source?: string | null
          subject?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      contact_settings: {
        Row: {
          category: string
          id: string
          key: string
          label: string
          updated_at: string
          updated_by: string | null
          value: string
        }
        Insert: {
          category?: string
          id?: string
          key: string
          label: string
          updated_at?: string
          updated_by?: string | null
          value: string
        }
        Update: {
          category?: string
          id?: string
          key?: string
          label?: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      cookie_prefs: {
        Row: {
          analytics: boolean
          marketing: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          analytics?: boolean
          marketing?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          analytics?: boolean
          marketing?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          created_at_program: string
          id: string
          program_id: string | null
          resource_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          created_at_program?: string
          id?: string
          program_id?: string | null
          resource_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_at_program?: string
          id?: string
          program_id?: string | null
          resource_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      items: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_public: boolean
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_public?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_public?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_issues: {
        Row: {
          categories: string[] | null
          content: string
          created_at: string
          external_url: string | null
          header_image_url: string | null
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          subtitle: string
          title: string
        }
        Insert: {
          categories?: string[] | null
          content: string
          created_at?: string
          external_url?: string | null
          header_image_url?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          subtitle: string
          title: string
        }
        Update: {
          categories?: string[] | null
          content?: string
          created_at?: string
          external_url?: string | null
          header_image_url?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          subtitle?: string
          title?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      newsletter_unsubscribes: {
        Row: {
          created_at: string
          email: string
          feedback: string | null
          id: string
          reason: string | null
          unsubscribed_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          feedback?: string | null
          id?: string
          reason?: string | null
          unsubscribed_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          feedback?: string | null
          id?: string
          reason?: string | null
          unsubscribed_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      notification_reads: {
        Row: {
          id: string
          notification_id: string
          read_at: string
          user_id: string
        }
        Insert: {
          id?: string
          notification_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          id?: string
          notification_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_reads_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          audience: string
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          audience?: string
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title: string
          type?: string
          user_id?: string | null
        }
        Update: {
          audience?: string
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          created_at: string
          evidence_url: string | null
          id: string
          method: string
          nonce: string | null
          notes: string | null
          payer_name: string | null
          payer_phone: string | null
          provider_payment_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          secret_hash: string | null
          secret_message: string | null
          status: string
          subscription_id: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          evidence_url?: string | null
          id?: string
          method: string
          nonce?: string | null
          notes?: string | null
          payer_name?: string | null
          payer_phone?: string | null
          provider_payment_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          secret_hash?: string | null
          secret_message?: string | null
          status?: string
          subscription_id: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          evidence_url?: string | null
          id?: string
          method?: string
          nonce?: string | null
          notes?: string | null
          payer_name?: string | null
          payer_phone?: string | null
          provider_payment_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          secret_hash?: string | null
          secret_message?: string | null
          status?: string
          subscription_id?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_events_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_integration_settings: {
        Row: {
          config: Json
          id: string
          provider: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          config?: Json
          id?: string
          provider?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config?: Json
          id?: string
          provider?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      payment_links: {
        Row: {
          created_at: string
          id: string
          order_id: string
          plan_key: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          plan_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          plan_key?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string | null
          currency: string
          id: string
          metadata: Json | null
          method: string
          paid_at: string | null
          plan_id: string | null
          provider: string | null
          provider_payment_id: string | null
          provider_session_id: string | null
          purpl_order_id: string | null
          purpl_payment_id: string | null
          raw: Json | null
          reference: string
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency: string
          id?: string
          metadata?: Json | null
          method: string
          paid_at?: string | null
          plan_id?: string | null
          provider?: string | null
          provider_payment_id?: string | null
          provider_session_id?: string | null
          purpl_order_id?: string | null
          purpl_payment_id?: string | null
          raw?: Json | null
          reference: string
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string
          id?: string
          metadata?: Json | null
          method?: string
          paid_at?: string | null
          plan_id?: string | null
          provider?: string | null
          provider_payment_id?: string | null
          provider_session_id?: string | null
          purpl_order_id?: string | null
          purpl_payment_id?: string | null
          raw?: Json | null
          reference?: string
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          amount_minor: number
          created_at: string | null
          currency: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          purpl_product_id: string | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          amount_minor: number
          created_at?: string | null
          currency?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          purpl_product_id?: string | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          amount_minor?: number
          created_at?: string | null
          currency?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          purpl_product_id?: string | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          is_premium: boolean
          premium_until: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          is_premium?: boolean
          premium_until?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_premium?: boolean
          premium_until?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      program_visibility: {
        Row: {
          program_id: string
          tier: Database["public"]["Enums"]["tier"]
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          program_id: string
          tier?: Database["public"]["Enums"]["tier"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          program_id?: string
          tier?: Database["public"]["Enums"]["tier"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "program_visibility_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: true
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      programs: {
        Row: {
          application_deadline: string | null
          archived_at: string | null
          category: string
          cover_url: string | null
          created_at: string
          deadline: string | null
          deadline_status: string | null
          deadline_tba: boolean
          deleted_at: string | null
          deleted_by: string | null
          description: string
          id: string
          industry: string
          is_public: boolean
          "Link to apply": string | null
          location: string
          logo_url: string | null
          name: string | null
          short_desc: string
          slug: string
          start_date: string | null
          sub_industry: string | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          application_deadline?: string | null
          archived_at?: string | null
          category: string
          cover_url?: string | null
          created_at?: string
          deadline?: string | null
          deadline_status?: string | null
          deadline_tba?: boolean
          deleted_at?: string | null
          deleted_by?: string | null
          description: string
          id?: string
          industry: string
          is_public?: boolean
          "Link to apply"?: string | null
          location: string
          logo_url?: string | null
          name?: string | null
          short_desc: string
          slug: string
          start_date?: string | null
          sub_industry?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          application_deadline?: string | null
          archived_at?: string | null
          category?: string
          cover_url?: string | null
          created_at?: string
          deadline?: string | null
          deadline_status?: string | null
          deadline_tba?: boolean
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string
          id?: string
          industry?: string
          is_public?: boolean
          "Link to apply"?: string | null
          location?: string
          logo_url?: string | null
          name?: string | null
          short_desc?: string
          slug?: string
          start_date?: string | null
          sub_industry?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          action_count: number
          action_type: string
          created_at: string
          id: string
          ip_address: unknown
          user_id: string | null
          window_start: string
        }
        Insert: {
          action_count?: number
          action_type: string
          created_at?: string
          id?: string
          ip_address?: unknown
          user_id?: string | null
          window_start?: string
        }
        Update: {
          action_count?: number
          action_type?: string
          created_at?: string
          id?: string
          ip_address?: unknown
          user_id?: string | null
          window_start?: string
        }
        Relationships: []
      }
      receipts: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          extra: Json | null
          id: string
          interval: string | null
          paid_at: string
          payment_brand: string | null
          payment_id: string | null
          payment_last4: string | null
          period_end: string | null
          period_start: string | null
          plan_name: string
          provider: string
          provider_txn_id: string
          user_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          currency: string
          extra?: Json | null
          id?: string
          interval?: string | null
          paid_at?: string
          payment_brand?: string | null
          payment_id?: string | null
          payment_last4?: string | null
          period_end?: string | null
          period_start?: string | null
          plan_name: string
          provider: string
          provider_txn_id: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          extra?: Json | null
          id?: string
          interval?: string | null
          paid_at?: string
          payment_brand?: string | null
          payment_id?: string | null
          payment_last4?: string | null
          period_end?: string | null
          period_start?: string | null
          plan_name?: string
          provider?: string
          provider_txn_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "receipts_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_visibility: {
        Row: {
          resource_id: string
          tier: Database["public"]["Enums"]["tier"]
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          resource_id: string
          tier?: Database["public"]["Enums"]["tier"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          resource_id?: string
          tier?: Database["public"]["Enums"]["tier"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_visibility_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: true
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          archived_at: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          external_url: string
          id: string
          industries: string[] | null
          industry: string | null
          is_public: boolean | null
          kind: string
          logo_url: string | null
          short_desc: string
          slug: string | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          external_url: string
          id?: string
          industries?: string[] | null
          industry?: string | null
          is_public?: boolean | null
          kind: string
          logo_url?: string | null
          short_desc: string
          slug?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          external_url?: string
          id?: string
          industries?: string[] | null
          industry?: string | null
          is_public?: boolean | null
          kind?: string
          logo_url?: string | null
          short_desc?: string
          slug?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      security_audit_log: {
        Row: {
          accessed_at: string
          action: string
          actor_id: string
          id: string
          ip_address: unknown
          metadata: Json | null
          table_name: string
        }
        Insert: {
          accessed_at?: string
          action: string
          actor_id: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          table_name: string
        }
        Update: {
          accessed_at?: string
          action?: string
          actor_id?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          table_name?: string
        }
        Relationships: []
      }
      signup_info: {
        Row: {
          age: number
          brief: string | null
          country: string
          country_other: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          industry: string
          industry_other: string | null
          phone: string
          profile_completed: boolean
          startup_name: string | null
          user_id: string
        }
        Insert: {
          age: number
          brief?: string | null
          country: string
          country_other?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          industry?: string
          industry_other?: string | null
          phone?: string
          profile_completed?: boolean
          startup_name?: string | null
          user_id: string
        }
        Update: {
          age?: number
          brief?: string | null
          country?: string
          country_other?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          industry?: string
          industry_other?: string | null
          phone?: string
          profile_completed?: boolean
          startup_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          amount: number
          billing_address_line1: string | null
          billing_address_line2: string | null
          billing_city: string | null
          billing_company: string | null
          billing_country: string | null
          billing_email: string | null
          billing_full_name: string | null
          billing_phone: string | null
          billing_vat_id: string | null
          cancel_at_period_end: boolean | null
          created_at: string
          evidence_url: string | null
          id: string
          interval: string
          next_billing_at: string | null
          payment_method: string | null
          payment_reference: string | null
          plan_id: string
          plan_name: string
          processor_txn_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          billing_address_line1?: string | null
          billing_address_line2?: string | null
          billing_city?: string | null
          billing_company?: string | null
          billing_country?: string | null
          billing_email?: string | null
          billing_full_name?: string | null
          billing_phone?: string | null
          billing_vat_id?: string | null
          cancel_at_period_end?: boolean | null
          created_at?: string
          evidence_url?: string | null
          id?: string
          interval: string
          next_billing_at?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          plan_id: string
          plan_name: string
          processor_txn_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          billing_address_line1?: string | null
          billing_address_line2?: string | null
          billing_city?: string | null
          billing_company?: string | null
          billing_country?: string | null
          billing_email?: string | null
          billing_full_name?: string | null
          billing_phone?: string | null
          billing_vat_id?: string | null
          cancel_at_period_end?: boolean | null
          created_at?: string
          evidence_url?: string | null
          id?: string
          interval?: string
          next_billing_at?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          plan_id?: string
          plan_name?: string
          processor_txn_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      templates: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          file_name: string | null
          file_path: string
          file_type: string | null
          id: string
          is_paid: boolean
          preview_url: string | null
          tags: string[] | null
          thumbnail_path: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name?: string | null
          file_path: string
          file_type?: string | null
          id?: string
          is_paid?: boolean
          preview_url?: string | null
          tags?: string[] | null
          thumbnail_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_name?: string | null
          file_path?: string
          file_type?: string | null
          id?: string
          is_paid?: boolean
          preview_url?: string | null
          tags?: string[] | null
          thumbnail_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          feedback: string | null
          id: string
          reason: string | null
          token: string
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          feedback?: string | null
          id?: string
          reason?: string | null
          token: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          feedback?: string | null
          id?: string
          reason?: string | null
          token?: string
        }
        Relationships: []
      }
      user_analytics_events: {
        Row: {
          anon_id: string | null
          created_at: string
          event_name: string
          id: string
          meta: Json | null
          path: string | null
          user_id: string | null
        }
        Insert: {
          anon_id?: string | null
          created_at?: string
          event_name: string
          id?: string
          meta?: Json | null
          path?: string | null
          user_id?: string | null
        }
        Update: {
          anon_id?: string | null
          created_at?: string
          event_name?: string
          id?: string
          meta?: Json | null
          path?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_cookie_consents: {
        Row: {
          analytics: boolean
          anon_id: string | null
          consent_version: string
          consented_at: string
          id: string
          necessary: boolean
          preferences: boolean
          updated_at: string
          user_id: string | null
        }
        Insert: {
          analytics?: boolean
          anon_id?: string | null
          consent_version?: string
          consented_at?: string
          id?: string
          necessary?: boolean
          preferences?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          analytics?: boolean
          anon_id?: string | null
          consent_version?: string
          consented_at?: string
          id?: string
          necessary?: boolean
          preferences?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          anon_id: string | null
          filters_programs: Json | null
          filters_resources: Json | null
          id: string
          language: string | null
          theme: string | null
          updated_at: string
          user_id: string | null
          view_mode: string | null
        }
        Insert: {
          anon_id?: string | null
          filters_programs?: Json | null
          filters_resources?: Json | null
          id?: string
          language?: string | null
          theme?: string | null
          updated_at?: string
          user_id?: string | null
          view_mode?: string | null
        }
        Update: {
          anon_id?: string | null
          filters_programs?: Json | null
          filters_resources?: Json | null
          id?: string
          language?: string | null
          theme?: string | null
          updated_at?: string
          user_id?: string | null
          view_mode?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          source: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          event_id: string
          event_type: string | null
          id: string
          merchant_reference: string | null
          notes: string | null
          order_id: string | null
          payload: Json | null
          processed_at: string
          provider: string
          received_at: string | null
          status: string | null
        }
        Insert: {
          event_id: string
          event_type?: string | null
          id?: string
          merchant_reference?: string | null
          notes?: string | null
          order_id?: string | null
          payload?: Json | null
          processed_at?: string
          provider: string
          received_at?: string | null
          status?: string | null
        }
        Update: {
          event_id?: string
          event_type?: string | null
          id?: string
          merchant_reference?: string | null
          notes?: string | null
          order_id?: string | null
          payload?: Json | null
          processed_at?: string
          provider?: string
          received_at?: string | null
          status?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      contact_messages_admin: {
        Row: {
          created_at: string | null
          email: string | null
          handled: boolean | null
          id: string | null
          ip: unknown
          message: string | null
          name: string | null
          source: string | null
          subject: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          handled?: boolean | null
          id?: string | null
          ip?: never
          message?: string | null
          name?: string | null
          source?: string | null
          subject?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          handled?: boolean | null
          id?: string | null
          ip?: never
          message?: string | null
          name?: string | null
          source?: string | null
          subject?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      payment_links_view: {
        Row: {
          created_at: string | null
          order_id: string | null
          plan_key: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          order_id?: string | null
          plan_key?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          order_id?: string | null
          plan_key?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      rls_policy_overview: {
        Row: {
          cmd: string | null
          has_check: boolean | null
          has_using: boolean | null
          policyname: unknown
          roles: unknown[] | null
          schemaname: unknown
          tablename: unknown
        }
        Relationships: []
      }
      signup_info_safe: {
        Row: {
          age: number | null
          brief: string | null
          country: string | null
          country_other: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string | null
          industry: string | null
          industry_other: string | null
          phone: string | null
          startup_name: string | null
          user_id: string | null
        }
        Insert: {
          age?: number | null
          brief?: string | null
          country?: string | null
          country_other?: string | null
          created_at?: string | null
          email?: never
          full_name?: string | null
          id?: string | null
          industry?: string | null
          industry_other?: string | null
          phone?: never
          startup_name?: string | null
          user_id?: string | null
        }
        Update: {
          age?: number | null
          brief?: string | null
          country?: string | null
          country_other?: string | null
          created_at?: string | null
          email?: never
          full_name?: string | null
          id?: string | null
          industry?: string | null
          industry_other?: string | null
          phone?: never
          startup_name?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      can_edit_content: { Args: { user_id: string }; Returns: boolean }
      can_manage_admins: { Args: { user_id: string }; Returns: boolean }
      can_view_admin: { Args: { user_id: string }; Returns: boolean }
      check_rate_limit: {
        Args: {
          p_action_type: string
          p_ip_address: unknown
          p_max_actions?: number
          p_user_id: string
          p_window_minutes?: number
        }
        Returns: boolean
      }
      clean_expired_unsubscribe_tokens: { Args: never; Returns: undefined }
      clean_old_activity_logs: { Args: never; Returns: undefined }
      clean_old_analytics_events: { Args: never; Returns: undefined }
      get_all_programs_admin: {
        Args: never
        Returns: {
          application_deadline: string
          archived_at: string
          category: string
          cover_url: string
          created_at: string
          deadline: string
          deadline_status: string
          deadline_tba: boolean
          description: string
          id: string
          industry: string
          is_public: boolean
          "Link to apply": string
          location: string
          logo_url: string
          name: string
          short_desc: string
          slug: string
          start_date: string
          sub_industry: string
          tags: string[]
          tier: Database["public"]["Enums"]["tier"]
          title: string
          updated_at: string
        }[]
      }
      get_all_resources_admin: {
        Args: { p_industries?: string[] }
        Returns: {
          archived_at: string
          created_at: string
          deleted_at: string
          deleted_by: string
          description: string
          external_url: string
          id: string
          industries: string[]
          industry: string
          is_public: boolean
          kind: string
          logo_url: string
          short_desc: string
          slug: string
          tags: string[]
          tier: Database["public"]["Enums"]["tier"]
          title: string
          updated_at: string
        }[]
      }
      get_favorite_type: {
        Args: { fav: Database["public"]["Tables"]["favorites"]["Row"] }
        Returns: string
      }
      get_programs_for_current_user: {
        Args: never
        Returns: {
          application_deadline: string
          archived_at: string
          category: string
          cover_url: string
          created_at: string
          deadline: string
          deadline_status: string
          deadline_tba: boolean
          description: string
          id: string
          industry: string
          is_public: boolean
          "Link to apply": string
          location: string
          logo_url: string
          name: string
          short_desc: string
          slug: string
          start_date: string
          sub_industry: string
          tags: string[]
          tier: Database["public"]["Enums"]["tier"]
          title: string
          updated_at: string
        }[]
      }
      get_purpl_public_settings: { Args: never; Returns: Json }
      get_resources_for_current_user:
        | {
            Args: never
            Returns: {
              archived_at: string | null
              created_at: string
              deleted_at: string | null
              deleted_by: string | null
              description: string | null
              external_url: string
              id: string
              industries: string[] | null
              industry: string | null
              is_public: boolean | null
              kind: string
              logo_url: string | null
              short_desc: string
              slug: string | null
              tags: string[] | null
              title: string
              updated_at: string
            }[]
            SetofOptions: {
              from: "*"
              to: "resources"
              isOneToOne: false
              isSetofReturn: true
            }
          }
        | {
            Args: { p_industries?: string[] }
            Returns: {
              archived_at: string | null
              created_at: string
              deleted_at: string | null
              deleted_by: string | null
              description: string | null
              external_url: string
              id: string
              industries: string[] | null
              industry: string | null
              is_public: boolean | null
              kind: string
              logo_url: string | null
              short_desc: string
              slug: string | null
              tags: string[] | null
              title: string
              updated_at: string
            }[]
            SetofOptions: {
              from: "*"
              to: "resources"
              isOneToOne: false
              isSetofReturn: true
            }
          }
        | {
            Args: { p_industry?: string }
            Returns: {
              archived_at: string | null
              created_at: string
              deleted_at: string | null
              deleted_by: string | null
              description: string | null
              external_url: string
              id: string
              industries: string[] | null
              industry: string | null
              is_public: boolean | null
              kind: string
              logo_url: string | null
              short_desc: string
              slug: string | null
              tags: string[] | null
              title: string
              updated_at: string
            }[]
            SetofOptions: {
              from: "*"
              to: "resources"
              isOneToOne: false
              isSetofReturn: true
            }
          }
      get_user_role: {
        Args: { user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      is_org_admin: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_org_member: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_user_paid: { Args: never; Returns: boolean }
      log_admin_action: {
        Args: {
          p_action: string
          p_metadata?: Json
          p_subject_id: string
          p_subject_type: string
        }
        Returns: undefined
      }
      set_program_tier: {
        Args: {
          p_program_id: string
          p_tier: Database["public"]["Enums"]["tier"]
        }
        Returns: undefined
      }
      set_resource_tier: {
        Args: {
          p_resource_id: string
          p_tier: Database["public"]["Enums"]["tier"]
        }
        Returns: undefined
      }
    }
    Enums: {
      admin_role: "super_admin" | "editor" | "viewer"
      app_org_role: "owner" | "admin" | "editor" | "viewer"
      app_role: "admin" | "user"
      tier: "free" | "paid" | "both" | "free_paid"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      admin_role: ["super_admin", "editor", "viewer"],
      app_org_role: ["owner", "admin", "editor", "viewer"],
      app_role: ["admin", "user"],
      tier: ["free", "paid", "both", "free_paid"],
    },
  },
} as const
