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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      aarvana_activity: {
        Row: {
          action: string
          actor: string | null
          created_at: string
          id: string
          module: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          created_at?: string
          id?: string
          module: string
        }
        Update: {
          action?: string
          actor?: string | null
          created_at?: string
          id?: string
          module?: string
        }
        Relationships: []
      }
      aarvana_cms_drafts: {
        Row: {
          data: NonNullable<Json>
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          key: string
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      aarvana_cms_live: {
        Row: {
          data: NonNullable<Json>
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          key: string
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      aarvana_enquiries: {
        Row: {
          consent: boolean
          created_at: string
          email: string
          id: string
          message: string
          mobile: string
          name: string
          notes: string
          preferred_date: string
          preferred_time: string
          project: string
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          consent: boolean
          created_at?: string
          email?: string
          id?: string
          message?: string
          mobile: string
          name: string
          notes?: string
          preferred_date?: string
          preferred_time?: string
          project: string
          source?: string
          status?: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          email?: string
          id?: string
          message?: string
          mobile?: string
          name?: string
          notes?: string
          preferred_date?: string
          preferred_time?: string
          project?: string
          source?: string
          status?: string
        }
        Relationships: []
      }
      admin_emails: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          description: string
          details: NonNullable<Json>
          highlights: string[]
          id: string
          image_url: string | null
          is_published: boolean
          location: string
          name: string
          slug: string
          sort_order: number
          status_label: string
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          details?: NonNullable<Json>
          highlights?: string[]
          id?: string
          image_url?: string | null
          is_published?: boolean
          location: string
          name: string
          slug: string
          sort_order?: number
          status_label?: string
          summary?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          details?: NonNullable<Json>
          highlights?: string[]
          id?: string
          image_url?: string | null
          is_published?: boolean
          location?: string
          name?: string
          slug?: string
          sort_order?: number
          status_label?: string
          summary?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          hero_mode: string
          hero_video_path: string | null
          hero_video_url: string | null
          id: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          hero_mode?: string
          hero_video_path?: string | null
          hero_video_url?: string | null
          id?: boolean
          updated_at?: string
        }
        Update: {
          hero_mode?: string
          hero_video_path?: string | null
          hero_video_url?: string | null
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      aarvana_admin_members: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          email: string
        }[]
      }
      aarvana_allow_admin: { Args: { p_email: string }; Returns: undefined }
      aarvana_media_unreferenced: { Args: { p_path: string }; Returns: boolean }
      aarvana_read_cms: {
        Args: Record<PropertyKey, never>
        Returns: {
          data: Json
          key: string
        }[]
      }
      aarvana_reorder_projects: {
        Args: { p_ids: string[] }
        Returns: undefined
      }
      aarvana_save_cms: {
        Args: { p_data: Json; p_key: string; p_publish: boolean }
        Returns: undefined
      }
      aarvana_submit_enquiry: { Args: { p: Json }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
    },
  },
} as const
