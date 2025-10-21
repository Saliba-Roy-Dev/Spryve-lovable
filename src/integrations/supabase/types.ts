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
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_paid_status"
            referencedColumns: ["user_id"]
          },
        ]
      }
      org_members: {
        Row: {
          created_at: string
          id: string
          org_id: string
          role: Database["public"]["Enums"]["app_org_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          org_id: string
          role?: Database["public"]["Enums"]["app_org_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          org_id?: string
          role?: Database["public"]["Enums"]["app_org_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          created_at: string
          evidence_url: string | null
          id: string
          method: string
          notes: string | null
          payer_name: string | null
          payer_phone: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          subscription_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          evidence_url?: string | null
          id?: string
          method: string
          notes?: string | null
          payer_name?: string | null
          payer_phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subscription_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          evidence_url?: string | null
          id?: string
          method?: string
          notes?: string | null
          payer_name?: string | null
          payer_phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subscription_id?: string
          user_id?: string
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
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "user_paid_status"
            referencedColumns: ["user_id"]
          },
        ]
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
          {
            foreignKeyName: "program_visibility_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "user_paid_status"
            referencedColumns: ["user_id"]
          },
        ]
      }
      programs: {
        Row: {
          category: string
          cover_url: string | null
          created_at: string
          deadline: string | null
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
          category: string
          cover_url?: string | null
          created_at?: string
          deadline?: string | null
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
          category?: string
          cover_url?: string | null
          created_at?: string
          deadline?: string | null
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
          {
            foreignKeyName: "resource_visibility_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "user_paid_status"
            referencedColumns: ["user_id"]
          },
        ]
      }
      resources: {
        Row: {
          created_at: string
          description: string | null
          external_url: string
          id: string
          is_public: boolean | null
          kind: string
          logo_url: string | null
          short_desc: string
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          external_url: string
          id?: string
          is_public?: boolean | null
          kind: string
          logo_url?: string | null
          short_desc: string
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          external_url?: string
          id?: string
          is_public?: boolean | null
          kind?: string
          logo_url?: string | null
          short_desc?: string
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      signup_info: {
        Row: {
          age: number
          brief: string
          country: string
          created_at: string
          email: string
          full_name: string
          id: string
          industry: string
          phone: string
          startup_name: string
          user_id: string
        }
        Insert: {
          age: number
          brief: string
          country: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          industry: string
          phone: string
          startup_name: string
          user_id: string
        }
        Update: {
          age?: number
          brief?: string
          country?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          industry?: string
          phone?: string
          startup_name?: string
          user_id?: string
        }
        Relationships: []
      }
      sponsors: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          kind: string
          logo_url: string | null
          name: string
          priority: number
          updated_at: string
          url: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          logo_url?: string | null
          name: string
          priority?: number
          updated_at?: string
          url?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          logo_url?: string | null
          name?: string
          priority?: number
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sponsors_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_paid_status"
            referencedColumns: ["user_id"]
          },
        ]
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
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_paid_status"
            referencedColumns: ["user_id"]
          },
        ]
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
    }
    Views: {
      user_paid_status: {
        Row: {
          is_paid: boolean | null
          user_id: string | null
        }
        Insert: {
          is_paid?: never
          user_id?: string | null
        }
        Update: {
          is_paid?: never
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_favorite_type: {
        Args: { fav: Database["public"]["Tables"]["favorites"]["Row"] }
        Returns: string
      }
      get_programs_for_current_user: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          cover_url: string | null
          created_at: string
          deadline: string | null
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
        }[]
      }
      get_resources_for_current_user: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          description: string | null
          external_url: string
          id: string
          is_public: boolean | null
          kind: string
          logo_url: string | null
          short_desc: string
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }[]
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
      is_admin: {
        Args: { user_id: string }
        Returns: boolean
      }
      is_org_admin: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_org_member: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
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
      app_org_role: "owner" | "admin" | "editor" | "viewer"
      app_role: "admin" | "user"
      tier: "free" | "paid" | "both"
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
      app_org_role: ["owner", "admin", "editor", "viewer"],
      app_role: ["admin", "user"],
      tier: ["free", "paid", "both"],
    },
  },
} as const
