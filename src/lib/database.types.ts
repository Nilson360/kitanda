
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "contributions": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"kind": Database["public"]['Enums']["contribution_kind"],"recipe_id": string | null,"region_id": string | null,"status": Database["public"]['Enums']["moderation_status"],"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"id"?: string,"kind": Database["public"]['Enums']["contribution_kind"],"recipe_id"?: string | null,"region_id"?: string | null,"status"?: Database["public"]['Enums']["moderation_status"],"user_id"?: string | null
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["contribution_kind"],"recipe_id"?: string | null,"region_id"?: string | null,"status"?: Database["public"]['Enums']["moderation_status"],"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "contributions_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contributions_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contributions_region_id_fkey"
      columns: ["region_id"]
isOneToOne: false
      referencedRelation: "regions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contributions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"cook_photos": {
                  Row: {
                    "created_at": string,"id": string,"recipe_id": string,"status": Database["public"]['Enums']["moderation_status"],"storage_path": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"recipe_id": string,"status"?: Database["public"]['Enums']["moderation_status"],"storage_path": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"recipe_id"?: string,"status"?: Database["public"]['Enums']["moderation_status"],"storage_path"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cook_photos_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cook_photos_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cook_photos_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"daily_featured": {
                  Row: {
                    "day": string,"recipe_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "day": string,"recipe_id": string
                  }
                  Update: {
                    "day"?: string,"recipe_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "daily_featured_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "daily_featured_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"daily_suggestion_log": {
                  Row: {
                    "recipe_id": string | null,"sent_on": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "recipe_id"?: string | null,"sent_on": string,"user_id": string
                  }
                  Update: {
                    "recipe_id"?: string | null,"sent_on"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "daily_suggestion_log_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "daily_suggestion_log_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "daily_suggestion_log_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"dietary_tags": {
                  Row: {
                    "id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"name": string
                  }
                  Update: {
                    "id"?: string,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"folders": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"position": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"position"?: number,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"position"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "folders_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"ingredients": {
                  Row: {
                    "created_at": string,"description": string | null,"id": string,"is_pantry_filter": boolean,"name": string,"name_plural": string | null,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"is_pantry_filter"?: boolean,"name": string,"name_plural"?: string | null,"slug": string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"is_pantry_filter"?: boolean,"name"?: string,"name_plural"?: string | null,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"meal_types": {
                  Row: {
                    "id": string,"name": string,"sort": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"name": string,"sort"?: number
                  }
                  Update: {
                    "id"?: string,"name"?: string,"sort"?: number
                  }
                  Relationships: [
                    
                  ]
                },"notification_prefs": {
                  Row: {
                    "daily_suggestion": boolean,"daily_time": string,"recipe_activity": boolean,"region_news": boolean,"timezone": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "daily_suggestion"?: boolean,"daily_time"?: string,"recipe_activity"?: boolean,"region_news"?: boolean,"timezone"?: string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "daily_suggestion"?: boolean,"daily_time"?: string,"recipe_activity"?: boolean,"region_news"?: boolean,"timezone"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notification_prefs_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "body": string,"created_at": string,"data": NonNullable<Json>,"id": string,"read_at": string | null,"title": string,"type": Database["public"]['Enums']["notification_type"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"data"?: NonNullable<Json>,"id"?: string,"read_at"?: string | null,"title": string,"type": Database["public"]['Enums']["notification_type"],"user_id": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"data"?: NonNullable<Json>,"id"?: string,"read_at"?: string | null,"title"?: string,"type"?: Database["public"]['Enums']["notification_type"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_path": string | null,"business_name": string | null,"created_at": string,"default_servings": number,"dietary_tags": (string)[],"display_name": string | null,"id": string,"kitchen_profile": Database["public"]['Enums']["kitchen_profile"],"locale": string,"onboarding_completed_at": string | null,"region_id": string | null,"role": Database["public"]['Enums']["app_role"],"theme": Database["public"]['Enums']["theme_pref"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"business_name"?: string | null,"created_at"?: string,"default_servings"?: number,"dietary_tags"?: (string)[],"display_name"?: string | null,"id": string,"kitchen_profile"?: Database["public"]['Enums']["kitchen_profile"],"locale"?: string,"onboarding_completed_at"?: string | null,"region_id"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"theme"?: Database["public"]['Enums']["theme_pref"],"updated_at"?: string
                  }
                  Update: {
                    "avatar_path"?: string | null,"business_name"?: string | null,"created_at"?: string,"default_servings"?: number,"dietary_tags"?: (string)[],"display_name"?: string | null,"id"?: string,"kitchen_profile"?: Database["public"]['Enums']["kitchen_profile"],"locale"?: string,"onboarding_completed_at"?: string | null,"region_id"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"theme"?: Database["public"]['Enums']["theme_pref"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_region_id_fkey"
      columns: ["region_id"]
isOneToOne: false
      referencedRelation: "regions"
      referencedColumns: ["id"]
    }
                  ]
                },"provinces": {
                  Row: {
                    "id": string,"name": string,"region_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"name": string,"region_id": string
                  }
                  Update: {
                    "id"?: string,"name"?: string,"region_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "provinces_region_id_fkey"
      columns: ["region_id"]
isOneToOne: false
      referencedRelation: "regions"
      referencedColumns: ["id"]
    }
                  ]
                },"push_tokens": {
                  Row: {
                    "app_version": string | null,"created_at": string,"device_name": string | null,"id": string,"last_seen_at": string,"platform": string,"token": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "app_version"?: string | null,"created_at"?: string,"device_name"?: string | null,"id"?: string,"last_seen_at"?: string,"platform": string,"token": string,"user_id": string
                  }
                  Update: {
                    "app_version"?: string | null,"created_at"?: string,"device_name"?: string | null,"id"?: string,"last_seen_at"?: string,"platform"?: string,"token"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_tokens_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"ratings": {
                  Row: {
                    "created_at": string,"recipe_id": string,"stars": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"recipe_id": string,"stars": number,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"recipe_id"?: string,"stars"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ratings_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ratings_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ratings_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_dietary_tags": {
                  Row: {
                    "recipe_id": string,"tag_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "recipe_id": string,"tag_id": string
                  }
                  Update: {
                    "recipe_id"?: string,"tag_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_dietary_tags_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_dietary_tags_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_dietary_tags_tag_id_fkey"
      columns: ["tag_id"]
isOneToOne: false
      referencedRelation: "dietary_tags"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_ingredients": {
                  Row: {
                    "alternative": string | null,"description": string | null,"id": string,"ingredient_id": string | null,"label": string,"label_plural": string | null,"position": number,"quantity": number | null,"recipe_id": string,"scales": boolean,"unit": Database["public"]['Enums']["quantity_unit"]
                  }
                  ComputedFields: never
                  Insert: {
                    "alternative"?: string | null,"description"?: string | null,"id"?: string,"ingredient_id"?: string | null,"label": string,"label_plural"?: string | null,"position": number,"quantity"?: number | null,"recipe_id": string,"scales"?: boolean,"unit"?: Database["public"]['Enums']["quantity_unit"]
                  }
                  Update: {
                    "alternative"?: string | null,"description"?: string | null,"id"?: string,"ingredient_id"?: string | null,"label"?: string,"label_plural"?: string | null,"position"?: number,"quantity"?: number | null,"recipe_id"?: string,"scales"?: boolean,"unit"?: Database["public"]['Enums']["quantity_unit"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_ingredients_ingredient_id_fkey"
      columns: ["ingredient_id"]
isOneToOne: false
      referencedRelation: "ingredients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_ingredients_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_ingredients_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_meal_types": {
                  Row: {
                    "meal_type_id": string,"recipe_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "meal_type_id": string,"recipe_id": string
                  }
                  Update: {
                    "meal_type_id"?: string,"recipe_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_meal_types_meal_type_id_fkey"
      columns: ["meal_type_id"]
isOneToOne: false
      referencedRelation: "meal_types"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_meal_types_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_meal_types_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_pairings": {
                  Row: {
                    "paired_recipe_id": string,"position": number,"recipe_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "paired_recipe_id": string,"position"?: number,"recipe_id": string
                  }
                  Update: {
                    "paired_recipe_id"?: string,"position"?: number,"recipe_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_pairings_paired_recipe_id_fkey"
      columns: ["paired_recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_pairings_paired_recipe_id_fkey"
      columns: ["paired_recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_pairings_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_pairings_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_photos": {
                  Row: {
                    "caption": string | null,"created_at": string,"credit": string | null,"id": string,"kind": Database["public"]['Enums']["photo_kind"],"position": number,"recipe_id": string,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "caption"?: string | null,"created_at"?: string,"credit"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["photo_kind"],"position"?: number,"recipe_id": string,"storage_path": string
                  }
                  Update: {
                    "caption"?: string | null,"created_at"?: string,"credit"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["photo_kind"],"position"?: number,"recipe_id"?: string,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_photos_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_photos_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_provinces": {
                  Row: {
                    "province_id": string,"recipe_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "province_id": string,"recipe_id": string
                  }
                  Update: {
                    "province_id"?: string,"recipe_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_provinces_province_id_fkey"
      columns: ["province_id"]
isOneToOne: false
      referencedRelation: "provinces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_provinces_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_provinces_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_regions_eaten": {
                  Row: {
                    "recipe_id": string,"region_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "recipe_id": string,"region_id": string
                  }
                  Update: {
                    "recipe_id"?: string,"region_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_regions_eaten_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_regions_eaten_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_regions_eaten_region_id_fkey"
      columns: ["region_id"]
isOneToOne: false
      referencedRelation: "regions"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_sources": {
                  Row: {
                    "id": string,"label": string,"recipe_id": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"label": string,"recipe_id": string,"url"?: string | null
                  }
                  Update: {
                    "id"?: string,"label"?: string,"recipe_id"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_sources_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_sources_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_stats": {
                  Row: {
                    "rating_avg": number | null,"rating_count": number,"recipe_id": string,"saves_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "rating_avg"?: number | null,"rating_count"?: number,"recipe_id": string,"saves_count"?: number
                  }
                  Update: {
                    "rating_avg"?: number | null,"rating_count"?: number,"recipe_id"?: string,"saves_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_stats_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: true
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_stats_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: true
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_step_ingredients": {
                  Row: {
                    "recipe_ingredient_id": string,"step_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "recipe_ingredient_id": string,"step_id": string
                  }
                  Update: {
                    "recipe_ingredient_id"?: string,"step_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_step_ingredients_recipe_ingredient_id_fkey"
      columns: ["recipe_ingredient_id"]
isOneToOne: false
      referencedRelation: "recipe_ingredients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_step_ingredients_step_id_fkey"
      columns: ["step_id"]
isOneToOne: false
      referencedRelation: "recipe_steps"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_steps": {
                  Row: {
                    "body": string,"duration_minutes": number | null,"id": string,"position": number,"recipe_id": string,"title": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"duration_minutes"?: number | null,"id"?: string,"position": number,"recipe_id": string,"title"?: string | null
                  }
                  Update: {
                    "body"?: string,"duration_minutes"?: number | null,"id"?: string,"position"?: number,"recipe_id"?: string,"title"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_steps_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_steps_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipe_variants": {
                  Row: {
                    "body": string,"id": string,"position": number,"recipe_id": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"id"?: string,"position"?: number,"recipe_id": string,"title": string
                  }
                  Update: {
                    "body"?: string,"id"?: string,"position"?: number,"recipe_id"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipe_variants_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipe_variants_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    }
                  ]
                },"recipes": {
                  Row: {
                    "author_display": string | null,"author_id": string | null,"base_servings": number,"content_verified": boolean,"cook_minutes": number | null,"cost": Database["public"]['Enums']["cost_level"],"created_at": string,"difficulty": Database["public"]['Enums']["difficulty"],"dish_type": Database["public"]['Enums']["dish_type"],"id": string,"is_national": boolean,"origin_label": string | null,"prep_minutes": number | null,"published_at": string | null,"region_id": string | null,"review_note": string | null,"search_vector": unknown,"slug": string,"status": Database["public"]['Enums']["recipe_status"],"story": string | null,"story_title": string | null,"summary": string | null,"title": string,"total_minutes": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_display"?: string | null,"author_id"?: string | null,"base_servings"?: number,"content_verified"?: boolean,"cook_minutes"?: number | null,"cost"?: Database["public"]['Enums']["cost_level"],"created_at"?: string,"difficulty"?: Database["public"]['Enums']["difficulty"],"dish_type"?: Database["public"]['Enums']["dish_type"],"id"?: string,"is_national"?: boolean,"origin_label"?: string | null,"prep_minutes"?: number | null,"published_at"?: string | null,"region_id"?: string | null,"review_note"?: string | null,"search_vector"?: unknown,"slug": string,"status"?: Database["public"]['Enums']["recipe_status"],"story"?: string | null,"story_title"?: string | null,"summary"?: string | null,"title": string,"total_minutes"?: never,"updated_at"?: string
                  }
                  Update: {
                    "author_display"?: string | null,"author_id"?: string | null,"base_servings"?: number,"content_verified"?: boolean,"cook_minutes"?: number | null,"cost"?: Database["public"]['Enums']["cost_level"],"created_at"?: string,"difficulty"?: Database["public"]['Enums']["difficulty"],"dish_type"?: Database["public"]['Enums']["dish_type"],"id"?: string,"is_national"?: boolean,"origin_label"?: string | null,"prep_minutes"?: number | null,"published_at"?: string | null,"region_id"?: string | null,"review_note"?: string | null,"search_vector"?: unknown,"slug"?: string,"status"?: Database["public"]['Enums']["recipe_status"],"story"?: string | null,"story_title"?: string | null,"summary"?: string | null,"title"?: string,"total_minutes"?: never,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recipes_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recipes_region_id_fkey"
      columns: ["region_id"]
isOneToOne: false
      referencedRelation: "regions"
      referencedColumns: ["id"]
    }
                  ]
                },"regions": {
                  Row: {
                    "description": string | null,"id": string,"name": string,"sort": number
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string | null,"id": string,"name": string,"sort"?: number
                  }
                  Update: {
                    "description"?: string | null,"id"?: string,"name"?: string,"sort"?: number
                  }
                  Relationships: [
                    
                  ]
                },"saved_recipes": {
                  Row: {
                    "created_at": string,"folder_id": string | null,"recipe_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"folder_id"?: string | null,"recipe_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"folder_id"?: string | null,"recipe_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "saved_recipes_folder_id_fkey"
      columns: ["folder_id"]
isOneToOne: false
      referencedRelation: "folders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "saved_recipes_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "saved_recipes_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "saved_recipes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"shopping_list_items": {
                  Row: {
                    "checked": boolean,"created_at": string,"id": string,"label": string,"list_id": string,"position": number,"quantity_text": string | null,"recipe_ingredient_id": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "checked"?: boolean,"created_at"?: string,"id"?: string,"label": string,"list_id": string,"position"?: number,"quantity_text"?: string | null,"recipe_ingredient_id"?: string | null,"user_id": string
                  }
                  Update: {
                    "checked"?: boolean,"created_at"?: string,"id"?: string,"label"?: string,"list_id"?: string,"position"?: number,"quantity_text"?: string | null,"recipe_ingredient_id"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "shopping_list_items_list_id_fkey"
      columns: ["list_id"]
isOneToOne: false
      referencedRelation: "shopping_lists"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "shopping_list_items_recipe_ingredient_id_fkey"
      columns: ["recipe_ingredient_id"]
isOneToOne: false
      referencedRelation: "recipe_ingredients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "shopping_list_items_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"shopping_lists": {
                  Row: {
                    "created_at": string,"id": string,"recipe_id": string | null,"servings": number | null,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"recipe_id"?: string | null,"servings"?: number | null,"title": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"recipe_id"?: string | null,"servings"?: number | null,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "shopping_lists_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipe_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "shopping_lists_recipe_id_fkey"
      columns: ["recipe_id"]
isOneToOne: false
      referencedRelation: "recipes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "shopping_lists_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "recipe_cards": {
                  Row: {
                    "author_display": string | null,"base_servings": number,"cost": Database["public"]['Enums']["cost_level"],"cover_path": string | null,"dietary_tags": (string)[] | null,"difficulty": Database["public"]['Enums']["difficulty"],"dish_type": Database["public"]['Enums']["dish_type"],"has_steps": boolean | null,"id": string,"is_national": boolean,"meal_types": (string)[] | null,"origin_label": string | null,"published_at": string | null,"rating_avg": number | null,"rating_count": number | null,"region_id": string | null,"slug": string,"summary": string | null,"title": string,"total_minutes": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "recipes_region_id_fkey"
      columns: ["region_id"]
isOneToOne: false
      referencedRelation: "regions"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "can_edit_recipe":
{ Args: { "p_recipe_id": string }; Returns: boolean
                           },
"can_read_recipe":
{ Args: { "p_recipe_id": string }; Returns: boolean
                           },
"due_daily_suggestions":
{ Args: { "p_limit"?: number,"p_window"?: string }; Returns: {
              "dietary_tags": (string)[],"local_day": string,"meal": string,"recent": (string)[],"region_id": string,"user_id": string
            }[]
                           },
"get_apple_credential":
{ Args: { "p_user_id": string }; Returns: string
                           },
"immutable_unaccent":
{ Args: { "": string }; Returns: string
                           },
"is_editor":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"refresh_recipe_search":
{ Args: { "p_recipe_id": string }; Returns: undefined
                           },
"refresh_recipe_stats":
{ Args: { "p_recipe_id": string }; Returns: undefined
                           },
"search_recipes":
{ Args: { "p_cost"?: Database["public"]['Enums']["cost_level"],"p_dietary"?: (string)[],"p_difficulty"?: Database["public"]['Enums']["difficulty"],"p_dish_type"?: Database["public"]['Enums']["dish_type"],"p_ingredient_ids"?: (string)[],"p_limit"?: number,"p_max_minutes"?: number,"p_meal"?: string,"p_offset"?: number,"p_query"?: string,"p_region"?: string,"p_sort"?: string }; Returns: {
              "cost": Database["public"]['Enums']["cost_level"],"cover_path": string,"difficulty": Database["public"]['Enums']["difficulty"],"dish_type": Database["public"]['Enums']["dish_type"],"id": string,"is_national": boolean,"matched_ingredients": number,"meal_types": (string)[],"origin_label": string,"rank": number,"rating_avg": number,"rating_count": number,"region_id": string,"slug": string,"summary": string,"title": string,"total_minutes": number
            }[]
                           },
"store_apple_credential":
{ Args: { "p_refresh_token": string,"p_user_id": string }; Returns: undefined
                           },
"suggest_recipe":
{ Args: { "p_dietary"?: (string)[],"p_exclude"?: (string)[],"p_meal": string,"p_region"?: string }; Returns: {
              "author_display": string | null,
"base_servings": number,
"cost": Database["public"]['Enums']["cost_level"],
"cover_path": string | null,
"dietary_tags": (string)[] | null,
"difficulty": Database["public"]['Enums']["difficulty"],
"dish_type": Database["public"]['Enums']["dish_type"],
"has_steps": boolean | null,
"id": string,
"is_national": boolean,
"meal_types": (string)[] | null,
"origin_label": string | null,
"published_at": string | null,
"rating_avg": number | null,
"rating_count": number | null,
"region_id": string | null,
"slug": string,
"summary": string | null,
"title": string,
"total_minutes": number | null
            }[]
                          SetofOptions: {
        from: "*"
        to: "recipe_cards"
        isOneToOne: false
        isSetofReturn: true
      } }
          }
          Enums: {
            "app_role": "user"|"editor"|"admin","contribution_kind": "historia"|"correcao"|"regiao","cost_level": "economico"|"medio"|"caro","difficulty": "facil"|"media"|"dificil","dish_type": "prato_principal"|"acompanhamento"|"sopa"|"petisco"|"entrada"|"doce"|"bebida","kitchen_profile": "casa"|"profissional","moderation_status": "pending"|"approved"|"rejected","notification_type": "daily_suggestion"|"region_new_recipe"|"recipe_rated"|"recipe_published"|"recipe_rejected"|"system","photo_kind": "gallery"|"story","quantity_unit": "g"|"kg"|"ml"|"l"|"un"|"colher_sopa"|"colher_cha"|"chavena"|"pitada"|"molho"|"q_b","recipe_status": "draft"|"pending_review"|"published"|"rejected"|"archived","theme_pref": "claro"|"escuro"|"auto"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "app_role": ["user", "editor", "admin"],"contribution_kind": ["historia", "correcao", "regiao"],"cost_level": ["economico", "medio", "caro"],"difficulty": ["facil", "media", "dificil"],"dish_type": ["prato_principal", "acompanhamento", "sopa", "petisco", "entrada", "doce", "bebida"],"kitchen_profile": ["casa", "profissional"],"moderation_status": ["pending", "approved", "rejected"],"notification_type": ["daily_suggestion", "region_new_recipe", "recipe_rated", "recipe_published", "recipe_rejected", "system"],"photo_kind": ["gallery", "story"],"quantity_unit": ["g", "kg", "ml", "l", "un", "colher_sopa", "colher_cha", "chavena", "pitada", "molho", "q_b"],"recipe_status": ["draft", "pending_review", "published", "rejected", "archived"],"theme_pref": ["claro", "escuro", "auto"]
          }
        }
} as const
