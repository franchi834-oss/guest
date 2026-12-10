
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
            "admins": {
                  Row: {
                    "creado_en": string,"perfil_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"perfil_id": string
                  }
                  Update: {
                    "creado_en"?: string,"perfil_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "admins_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: true
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"bloqueos": {
                  Row: {
                    "bloqueado_id": string,"bloqueador_id": string,"creado_en": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bloqueado_id": string,"bloqueador_id": string,"creado_en"?: string
                  }
                  Update: {
                    "bloqueado_id"?: string,"bloqueador_id"?: string,"creado_en"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bloqueos_bloqueado_id_fkey"
      columns: ["bloqueado_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bloqueos_bloqueador_id_fkey"
      columns: ["bloqueador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"ciudades": {
                  Row: {
                    "id": number,"nombre": string,"pais": string,"provincia": string | null,"ubicacion": unknown
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"nombre": string,"pais": string,"provincia"?: string | null,"ubicacion"?: unknown
                  }
                  Update: {
                    "id"?: never,"nombre"?: string,"pais"?: string,"provincia"?: string | null,"ubicacion"?: unknown
                  }
                  Relationships: [
                    {
      foreignKeyName: "ciudades_pais_fkey"
      columns: ["pais"]
isOneToOne: false
      referencedRelation: "paises"
      referencedColumns: ["codigo"]
    }
                  ]
                },"comisiones": {
                  Row: {
                    "pct": number,"tipo": Database["public"]['Enums']["tipo_pago"]
                  }
                  ComputedFields: never
                  Insert: {
                    "pct": number,"tipo": Database["public"]['Enums']["tipo_pago"]
                  }
                  Update: {
                    "pct"?: number,"tipo"?: Database["public"]['Enums']["tipo_pago"]
                  }
                  Relationships: [
                    
                  ]
                },"compras_contenido": {
                  Row: {
                    "comprador_id": string,"contenido_id": string,"creado_en": string,"pago_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "comprador_id": string,"contenido_id": string,"creado_en"?: string,"pago_id"?: string | null
                  }
                  Update: {
                    "comprador_id"?: string,"contenido_id"?: string,"creado_en"?: string,"pago_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "compras_contenido_comprador_id_fkey"
      columns: ["comprador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "compras_contenido_contenido_id_fkey"
      columns: ["contenido_id"]
isOneToOne: false
      referencedRelation: "contenidos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "compras_contenido_pago_id_fkey"
      columns: ["pago_id"]
isOneToOne: false
      referencedRelation: "pagos"
      referencedColumns: ["id"]
    }
                  ]
                },"condiciones": {
                  Row: {
                    "actualizado_en": string,"comision_pct": number,"deposito": string | null,"estadia": string | null,"ofrece": (string)[],"publicacion_id": string,"requisitos": (string)[],"usd_por_dia": number | null,"usd_por_mes": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"comision_pct"?: number,"deposito"?: string | null,"estadia"?: string | null,"ofrece"?: (string)[],"publicacion_id": string,"requisitos"?: (string)[],"usd_por_dia"?: number | null,"usd_por_mes"?: number | null
                  }
                  Update: {
                    "actualizado_en"?: string,"comision_pct"?: number,"deposito"?: string | null,"estadia"?: string | null,"ofrece"?: (string)[],"publicacion_id"?: string,"requisitos"?: (string)[],"usd_por_dia"?: number | null,"usd_por_mes"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "condiciones_publicacion_id_fkey"
      columns: ["publicacion_id"]
isOneToOne: true
      referencedRelation: "publicaciones"
      referencedColumns: ["id"]
    }
                  ]
                },"contenido_archivos": {
                  Row: {
                    "contenido_id": string,"id": string,"nombre": string,"orden": number,"ruta": string
                  }
                  ComputedFields: never
                  Insert: {
                    "contenido_id": string,"id"?: string,"nombre": string,"orden"?: number,"ruta": string
                  }
                  Update: {
                    "contenido_id"?: string,"id"?: string,"nombre"?: string,"orden"?: number,"ruta"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contenido_archivos_contenido_id_fkey"
      columns: ["contenido_id"]
isOneToOne: false
      referencedRelation: "contenidos"
      referencedColumns: ["id"]
    }
                  ]
                },"contenidos": {
                  Row: {
                    "audiencia": string,"autor_id": string,"creado_en": string,"descripcion": string,"duracion": string | null,"estado": Database["public"]['Enums']["estado_publicacion"],"estilos": (string)[],"estudio_id": string | null,"formato": string | null,"id": string,"moneda": Database["public"]['Enums']["moneda"],"precio": number,"tipo": Database["public"]['Enums']["tipo_contenido"],"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audiencia"?: string,"autor_id": string,"creado_en"?: string,"descripcion"?: string,"duracion"?: string | null,"estado"?: Database["public"]['Enums']["estado_publicacion"],"estilos"?: (string)[],"estudio_id"?: string | null,"formato"?: string | null,"id"?: string,"moneda"?: Database["public"]['Enums']["moneda"],"precio"?: number,"tipo": Database["public"]['Enums']["tipo_contenido"],"titulo": string
                  }
                  Update: {
                    "audiencia"?: string,"autor_id"?: string,"creado_en"?: string,"descripcion"?: string,"duracion"?: string | null,"estado"?: Database["public"]['Enums']["estado_publicacion"],"estilos"?: (string)[],"estudio_id"?: string | null,"formato"?: string | null,"id"?: string,"moneda"?: Database["public"]['Enums']["moneda"],"precio"?: number,"tipo"?: Database["public"]['Enums']["tipo_contenido"],"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contenidos_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contenidos_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    }
                  ]
                },"conversaciones": {
                  Row: {
                    "creado_en": string,"id": string,"ultimo_mensaje_en": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"id"?: string,"ultimo_mensaje_en"?: string
                  }
                  Update: {
                    "creado_en"?: string,"id"?: string,"ultimo_mensaje_en"?: string
                  }
                  Relationships: [
                    
                  ]
                },"cotizaciones": {
                  Row: {
                    "compra": number,"fecha_fuente": string | null,"fuente": string,"id": number,"obtenida_en": string,"venta": number
                  }
                  ComputedFields: never
                  Insert: {
                    "compra": number,"fecha_fuente"?: string | null,"fuente": string,"id"?: never,"obtenida_en"?: string,"venta": number
                  }
                  Update: {
                    "compra"?: number,"fecha_fuente"?: string | null,"fuente"?: string,"id"?: never,"obtenida_en"?: string,"venta"?: number
                  }
                  Relationships: [
                    
                  ]
                },"cuentas_mp": {
                  Row: {
                    "access_token": string,"conectada_en": string,"expira_en": string | null,"mp_user_id": string,"perfil_id": string,"refresh_token": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "access_token": string,"conectada_en"?: string,"expira_en"?: string | null,"mp_user_id": string,"perfil_id": string,"refresh_token"?: string | null
                  }
                  Update: {
                    "access_token"?: string,"conectada_en"?: string,"expira_en"?: string | null,"mp_user_id"?: string,"perfil_id"?: string,"refresh_token"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "cuentas_mp_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: true
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"datos_privados": {
                  Row: {
                    "actualizado_en": string,"cuit": string | null,"direccion": string | null,"documento": string | null,"fecha_nacimiento": string | null,"nombre_legal": string | null,"perfil_id": string,"telefono": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"cuit"?: string | null,"direccion"?: string | null,"documento"?: string | null,"fecha_nacimiento"?: string | null,"nombre_legal"?: string | null,"perfil_id": string,"telefono"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"cuit"?: string | null,"direccion"?: string | null,"documento"?: string | null,"fecha_nacimiento"?: string | null,"nombre_legal"?: string | null,"perfil_id"?: string,"telefono"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "datos_privados_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: true
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"equipo": {
                  Row: {
                    "creado_en": string,"disponibilidad": string,"estudio_id": string,"perfil_id": string,"premium": boolean,"rol": Database["public"]['Enums']["rol_equipo"]
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"disponibilidad"?: string,"estudio_id": string,"perfil_id": string,"premium"?: boolean,"rol": Database["public"]['Enums']["rol_equipo"]
                  }
                  Update: {
                    "creado_en"?: string,"disponibilidad"?: string,"estudio_id"?: string,"perfil_id"?: string,"premium"?: boolean,"rol"?: Database["public"]['Enums']["rol_equipo"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "equipo_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "equipo_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"estilos": {
                  Row: {
                    "nombre": string,"orden": number,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "nombre": string,"orden"?: number,"slug": string
                  }
                  Update: {
                    "nombre"?: string,"orden"?: number,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"estudios": {
                  Row: {
                    "acc_bano": boolean,"acc_rampa": boolean,"actualizado_en": string,"ciudad_id": number | null,"creado_en": string,"descripcion": string,"direccion": string | null,"dueno_id": string,"estilos": (string)[],"id": string,"instagram": string | null,"nombre": string,"seg_area_separada": boolean,"seg_autoclave": boolean,"seg_descartables": boolean,"seg_licencia": boolean,"seg_residuos": boolean,"solo_verificados": boolean,"ubicacion": unknown,"verificado_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acc_bano"?: boolean,"acc_rampa"?: boolean,"actualizado_en"?: string,"ciudad_id"?: number | null,"creado_en"?: string,"descripcion"?: string,"direccion"?: string | null,"dueno_id": string,"estilos"?: (string)[],"id"?: string,"instagram"?: string | null,"nombre": string,"seg_area_separada"?: boolean,"seg_autoclave"?: boolean,"seg_descartables"?: boolean,"seg_licencia"?: boolean,"seg_residuos"?: boolean,"solo_verificados"?: boolean,"ubicacion"?: unknown,"verificado_en"?: string | null
                  }
                  Update: {
                    "acc_bano"?: boolean,"acc_rampa"?: boolean,"actualizado_en"?: string,"ciudad_id"?: number | null,"creado_en"?: string,"descripcion"?: string,"direccion"?: string | null,"dueno_id"?: string,"estilos"?: (string)[],"id"?: string,"instagram"?: string | null,"nombre"?: string,"seg_area_separada"?: boolean,"seg_autoclave"?: boolean,"seg_descartables"?: boolean,"seg_licencia"?: boolean,"seg_residuos"?: boolean,"solo_verificados"?: boolean,"ubicacion"?: unknown,"verificado_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "estudios_ciudad_id_fkey"
      columns: ["ciudad_id"]
isOneToOne: false
      referencedRelation: "ciudades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "estudios_dueno_id_fkey"
      columns: ["dueno_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"exposiciones": {
                  Row: {
                    "ciudad_id": number | null,"creado_en": string,"descripcion": string,"desde": string,"direccion": string | null,"estado": Database["public"]['Enums']["estado_publicacion"],"hasta": string,"id": string,"nombre": string,"organizador_id": string,"reglas": (string)[],"requisitos": (string)[],"ubicacion": unknown
                  }
                  ComputedFields: never
                  Insert: {
                    "ciudad_id"?: number | null,"creado_en"?: string,"descripcion"?: string,"desde": string,"direccion"?: string | null,"estado"?: Database["public"]['Enums']["estado_publicacion"],"hasta": string,"id"?: string,"nombre": string,"organizador_id": string,"reglas"?: (string)[],"requisitos"?: (string)[],"ubicacion"?: unknown
                  }
                  Update: {
                    "ciudad_id"?: number | null,"creado_en"?: string,"descripcion"?: string,"desde"?: string,"direccion"?: string | null,"estado"?: Database["public"]['Enums']["estado_publicacion"],"hasta"?: string,"id"?: string,"nombre"?: string,"organizador_id"?: string,"reglas"?: (string)[],"requisitos"?: (string)[],"ubicacion"?: unknown
                  }
                  Relationships: [
                    {
      foreignKeyName: "exposiciones_ciudad_id_fkey"
      columns: ["ciudad_id"]
isOneToOne: false
      referencedRelation: "ciudades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "exposiciones_organizador_id_fkey"
      columns: ["organizador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"favoritos": {
                  Row: {
                    "creado_en": string,"favorito_estudio_id": string | null,"favorito_perfil_id": string | null,"id": string,"lista": string,"perfil_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"favorito_estudio_id"?: string | null,"favorito_perfil_id"?: string | null,"id"?: string,"lista"?: string,"perfil_id": string
                  }
                  Update: {
                    "creado_en"?: string,"favorito_estudio_id"?: string | null,"favorito_perfil_id"?: string | null,"id"?: string,"lista"?: string,"perfil_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "favoritos_favorito_estudio_id_fkey"
      columns: ["favorito_estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favoritos_favorito_perfil_id_fkey"
      columns: ["favorito_perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favoritos_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"fichas_salud": {
                  Row: {
                    "acepta_consentimiento": boolean,"acepta_fotos": boolean,"cliente_id": string,"detalle": string,"firmado_en": string,"respuestas": NonNullable<Json>,"turno_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "acepta_consentimiento": boolean,"acepta_fotos"?: boolean,"cliente_id": string,"detalle"?: string,"firmado_en"?: string,"respuestas": NonNullable<Json>,"turno_id": string
                  }
                  Update: {
                    "acepta_consentimiento"?: boolean,"acepta_fotos"?: boolean,"cliente_id"?: string,"detalle"?: string,"firmado_en"?: string,"respuestas"?: NonNullable<Json>,"turno_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fichas_salud_cliente_id_fkey"
      columns: ["cliente_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fichas_salud_turno_id_fkey"
      columns: ["turno_id"]
isOneToOne: true
      referencedRelation: "turnos"
      referencedColumns: ["id"]
    }
                  ]
                },"impulsos": {
                  Row: {
                    "desde": string,"hasta": string,"id": string,"pago_id": string | null,"perfil_id": string,"plan": string
                  }
                  ComputedFields: never
                  Insert: {
                    "desde": string,"hasta": string,"id"?: string,"pago_id"?: string | null,"perfil_id": string,"plan": string
                  }
                  Update: {
                    "desde"?: string,"hasta"?: string,"id"?: string,"pago_id"?: string | null,"perfil_id"?: string,"plan"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "impulsos_pago_id_fkey"
      columns: ["pago_id"]
isOneToOne: false
      referencedRelation: "pagos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "impulsos_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"likes": {
                  Row: {
                    "a_id": string,"creado_en": string,"de_id": string,"estado": string,"idea": string
                  }
                  ComputedFields: never
                  Insert: {
                    "a_id": string,"creado_en"?: string,"de_id": string,"estado"?: string,"idea"?: string
                  }
                  Update: {
                    "a_id"?: string,"creado_en"?: string,"de_id"?: string,"estado"?: string,"idea"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "likes_a_id_fkey"
      columns: ["a_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "likes_de_id_fkey"
      columns: ["de_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"marcas": {
                  Row: {
                    "id": number,"nombre": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"nombre": string
                  }
                  Update: {
                    "id"?: never,"nombre"?: string
                  }
                  Relationships: [
                    
                  ]
                },"medios": {
                  Row: {
                    "creado_en": string,"epigrafe": string,"estudio_id": string | null,"id": string,"orden": number,"perfil_id": string | null,"ruta": string,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"epigrafe"?: string,"estudio_id"?: string | null,"id"?: string,"orden"?: number,"perfil_id"?: string | null,"ruta": string,"tipo": string
                  }
                  Update: {
                    "creado_en"?: string,"epigrafe"?: string,"estudio_id"?: string | null,"id"?: string,"orden"?: number,"perfil_id"?: string | null,"ruta"?: string,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "medios_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "medios_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"mensajes": {
                  Row: {
                    "autor_id": string,"conversacion_id": string,"creado_en": string,"id": string,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id": string,"conversacion_id": string,"creado_en"?: string,"id"?: string,"texto": string
                  }
                  Update: {
                    "autor_id"?: string,"conversacion_id"?: string,"creado_en"?: string,"id"?: string,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "mensajes_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mensajes_conversacion_id_fkey"
      columns: ["conversacion_id"]
isOneToOne: false
      referencedRelation: "conversaciones"
      referencedColumns: ["id"]
    }
                  ]
                },"novedades": {
                  Row: {
                    "cuerpo": string,"id": string,"publicado_en": string,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cuerpo": string,"id"?: string,"publicado_en"?: string,"titulo": string
                  }
                  Update: {
                    "cuerpo"?: string,"id"?: string,"publicado_en"?: string,"titulo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pagos": {
                  Row: {
                    "actualizado_en": string,"cobrador_id": string | null,"comision_ars": number,"comision_pct": number,"cotizacion_id": number | null,"cotizacion_venta": number | null,"creado_en": string,"detalle": NonNullable<Json>,"estado": Database["public"]['Enums']["estado_pago"],"id": string,"monto_ars": number,"monto_usd": number,"mp_payment_id": string | null,"mp_preference_id": string | null,"pagador_id": string,"referencia_id": string | null,"tipo": Database["public"]['Enums']["tipo_pago"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"cobrador_id"?: string | null,"comision_ars"?: number,"comision_pct"?: number,"cotizacion_id"?: number | null,"cotizacion_venta"?: number | null,"creado_en"?: string,"detalle"?: NonNullable<Json>,"estado"?: Database["public"]['Enums']["estado_pago"],"id"?: string,"monto_ars": number,"monto_usd": number,"mp_payment_id"?: string | null,"mp_preference_id"?: string | null,"pagador_id": string,"referencia_id"?: string | null,"tipo": Database["public"]['Enums']["tipo_pago"]
                  }
                  Update: {
                    "actualizado_en"?: string,"cobrador_id"?: string | null,"comision_ars"?: number,"comision_pct"?: number,"cotizacion_id"?: number | null,"cotizacion_venta"?: number | null,"creado_en"?: string,"detalle"?: NonNullable<Json>,"estado"?: Database["public"]['Enums']["estado_pago"],"id"?: string,"monto_ars"?: number,"monto_usd"?: number,"mp_payment_id"?: string | null,"mp_preference_id"?: string | null,"pagador_id"?: string,"referencia_id"?: string | null,"tipo"?: Database["public"]['Enums']["tipo_pago"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "pagos_cobrador_id_fkey"
      columns: ["cobrador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pagos_cotizacion_id_fkey"
      columns: ["cotizacion_id"]
isOneToOne: false
      referencedRelation: "cotizaciones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pagos_pagador_id_fkey"
      columns: ["pagador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"paises": {
                  Row: {
                    "codigo": string,"nombre": string
                  }
                  ComputedFields: never
                  Insert: {
                    "codigo": string,"nombre": string
                  }
                  Update: {
                    "codigo"?: string,"nombre"?: string
                  }
                  Relationships: [
                    
                  ]
                },"participantes": {
                  Row: {
                    "conversacion_id": string,"leido_hasta": string | null,"perfil_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "conversacion_id": string,"leido_hasta"?: string | null,"perfil_id": string
                  }
                  Update: {
                    "conversacion_id"?: string,"leido_hasta"?: string | null,"perfil_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "participantes_conversacion_id_fkey"
      columns: ["conversacion_id"]
isOneToOne: false
      referencedRelation: "conversaciones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "participantes_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"patrocinios": {
                  Row: {
                    "estudio_id": string | null,"exposicion_id": string | null,"id": string,"marca_id": number,"perfil_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "estudio_id"?: string | null,"exposicion_id"?: string | null,"id"?: string,"marca_id": number,"perfil_id"?: string | null
                  }
                  Update: {
                    "estudio_id"?: string | null,"exposicion_id"?: string | null,"id"?: string,"marca_id"?: number,"perfil_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "patrocinios_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "patrocinios_exposicion_id_fkey"
      columns: ["exposicion_id"]
isOneToOne: false
      referencedRelation: "exposiciones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "patrocinios_marca_id_fkey"
      columns: ["marca_id"]
isOneToOne: false
      referencedRelation: "marcas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "patrocinios_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"pedido_items": {
                  Row: {
                    "cantidad": number,"pedido_id": string,"precio_unitario_ars": number,"producto_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"pedido_id": string,"precio_unitario_ars": number,"producto_id": string
                  }
                  Update: {
                    "cantidad"?: number,"pedido_id"?: string,"precio_unitario_ars"?: number,"producto_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pedido_items_pedido_id_fkey"
      columns: ["pedido_id"]
isOneToOne: false
      referencedRelation: "pedidos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pedido_items_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    }
                  ]
                },"pedidos": {
                  Row: {
                    "comprador_id": string,"creado_en": string,"envio_ars": number,"envio_datos": NonNullable<Json>,"envio_metodo": string,"estado": string,"id": string,"pago_id": string | null,"tienda_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "comprador_id": string,"creado_en"?: string,"envio_ars"?: number,"envio_datos"?: NonNullable<Json>,"envio_metodo": string,"estado"?: string,"id"?: string,"pago_id"?: string | null,"tienda_id": string
                  }
                  Update: {
                    "comprador_id"?: string,"creado_en"?: string,"envio_ars"?: number,"envio_datos"?: NonNullable<Json>,"envio_metodo"?: string,"estado"?: string,"id"?: string,"pago_id"?: string | null,"tienda_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pedidos_comprador_id_fkey"
      columns: ["comprador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pedidos_pago_id_fkey"
      columns: ["pago_id"]
isOneToOne: false
      referencedRelation: "pagos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pedidos_tienda_id_fkey"
      columns: ["tienda_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "actualizado_en": string,"anios_experiencia": number | null,"avatar_path": string | null,"bio": string,"ciudad_id": number | null,"codigo_referido": string | null,"creado_en": string,"estilos": (string)[],"id": string,"instagram": string | null,"nombre": string,"pais": string | null,"referido_por": string | null,"rol": Database["public"]['Enums']["rol"] | null,"solo_verificados": boolean,"usuario": string | null,"verificado_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"anios_experiencia"?: number | null,"avatar_path"?: string | null,"bio"?: string,"ciudad_id"?: number | null,"codigo_referido"?: string | null,"creado_en"?: string,"estilos"?: (string)[],"id": string,"instagram"?: string | null,"nombre"?: string,"pais"?: string | null,"referido_por"?: string | null,"rol"?: Database["public"]['Enums']["rol"] | null,"solo_verificados"?: boolean,"usuario"?: string | null,"verificado_en"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"anios_experiencia"?: number | null,"avatar_path"?: string | null,"bio"?: string,"ciudad_id"?: number | null,"codigo_referido"?: string | null,"creado_en"?: string,"estilos"?: (string)[],"id"?: string,"instagram"?: string | null,"nombre"?: string,"pais"?: string | null,"referido_por"?: string | null,"rol"?: Database["public"]['Enums']["rol"] | null,"solo_verificados"?: boolean,"usuario"?: string | null,"verificado_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "perfiles_ciudad_id_fkey"
      columns: ["ciudad_id"]
isOneToOne: false
      referencedRelation: "ciudades"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "perfiles_pais_fkey"
      columns: ["pais"]
isOneToOne: false
      referencedRelation: "paises"
      referencedColumns: ["codigo"]
    },{
      foreignKeyName: "perfiles_referido_por_fkey"
      columns: ["referido_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"planes": {
                  Row: {
                    "activo": boolean,"codigo": string,"nombre": string,"permite_vender": boolean,"precio_usd": number,"rol": Database["public"]['Enums']["rol"]
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"codigo": string,"nombre": string,"permite_vender"?: boolean,"precio_usd": number,"rol": Database["public"]['Enums']["rol"]
                  }
                  Update: {
                    "activo"?: boolean,"codigo"?: string,"nombre"?: string,"permite_vender"?: boolean,"precio_usd"?: number,"rol"?: Database["public"]['Enums']["rol"]
                  }
                  Relationships: [
                    
                  ]
                },"postulacion_eventos": {
                  Row: {
                    "autor_id": string | null,"creado_en": string,"estado": Database["public"]['Enums']["estado_postulacion"],"id": number,"postulacion_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"creado_en"?: string,"estado": Database["public"]['Enums']["estado_postulacion"],"id"?: never,"postulacion_id": string
                  }
                  Update: {
                    "autor_id"?: string | null,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_postulacion"],"id"?: never,"postulacion_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "postulacion_eventos_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "postulacion_eventos_postulacion_id_fkey"
      columns: ["postulacion_id"]
isOneToOne: false
      referencedRelation: "postulaciones"
      referencedColumns: ["id"]
    }
                  ]
                },"postulaciones": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"estado": Database["public"]['Enums']["estado_postulacion"],"id": string,"mensaje": string,"postulante_id": string,"publicacion_id": string | null,"puesto_id": string | null,"estudio_de_postulacion": string | null,"puede_postularse": boolean | null
                  }
                  ComputedFields: "estudio_de_postulacion" | "puede_postularse"
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_postulacion"],"id"?: string,"mensaje"?: string,"postulante_id": string,"publicacion_id"?: string | null,"puesto_id"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_postulacion"],"id"?: string,"mensaje"?: string,"postulante_id"?: string,"publicacion_id"?: string | null,"puesto_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "postulaciones_postulante_id_fkey"
      columns: ["postulante_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "postulaciones_publicacion_id_fkey"
      columns: ["publicacion_id"]
isOneToOne: false
      referencedRelation: "publicaciones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "postulaciones_puesto_id_fkey"
      columns: ["puesto_id"]
isOneToOne: false
      referencedRelation: "puestos"
      referencedColumns: ["id"]
    }
                  ]
                },"postulaciones_expo": {
                  Row: {
                    "creado_en": string,"estado": string,"estilo": string | null,"id": string,"mensaje": string,"pago_id": string | null,"puesto_expo_id": string,"tatuador_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"estado"?: string,"estilo"?: string | null,"id"?: string,"mensaje"?: string,"pago_id"?: string | null,"puesto_expo_id": string,"tatuador_id": string
                  }
                  Update: {
                    "creado_en"?: string,"estado"?: string,"estilo"?: string | null,"id"?: string,"mensaje"?: string,"pago_id"?: string | null,"puesto_expo_id"?: string,"tatuador_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "postulaciones_expo_pago_id_fkey"
      columns: ["pago_id"]
isOneToOne: false
      referencedRelation: "pagos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "postulaciones_expo_puesto_expo_id_fkey"
      columns: ["puesto_expo_id"]
isOneToOne: false
      referencedRelation: "puestos_expo"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "postulaciones_expo_tatuador_id_fkey"
      columns: ["tatuador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"preferencias": {
                  Row: {
                    "actualizado_en": string,"datos": NonNullable<Json>,"perfil_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"datos"?: NonNullable<Json>,"perfil_id": string
                  }
                  Update: {
                    "actualizado_en"?: string,"datos"?: NonNullable<Json>,"perfil_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "preferencias_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: true
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"premios": {
                  Row: {
                    "estudio_id": string | null,"id": string,"perfil_id": string | null,"periodo": string,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "estudio_id"?: string | null,"id"?: string,"perfil_id"?: string | null,"periodo": string,"tipo": string
                  }
                  Update: {
                    "estudio_id"?: string | null,"id"?: string,"perfil_id"?: string | null,"periodo"?: string,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "premios_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "premios_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"productos": {
                  Row: {
                    "activo": boolean,"categoria": string,"creado_en": string,"descripcion": string,"envio_mismo_dia": boolean,"id": string,"moneda": Database["public"]['Enums']["moneda"],"nombre": string,"precio": number,"stock": number,"tienda_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"categoria": string,"creado_en"?: string,"descripcion"?: string,"envio_mismo_dia"?: boolean,"id"?: string,"moneda"?: Database["public"]['Enums']["moneda"],"nombre": string,"precio": number,"stock"?: number,"tienda_id": string
                  }
                  Update: {
                    "activo"?: boolean,"categoria"?: string,"creado_en"?: string,"descripcion"?: string,"envio_mismo_dia"?: boolean,"id"?: string,"moneda"?: Database["public"]['Enums']["moneda"],"nombre"?: string,"precio"?: number,"stock"?: number,"tienda_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "productos_tienda_id_fkey"
      columns: ["tienda_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"publicaciones": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"descripcion": string,"desde": string | null,"estado": Database["public"]['Enums']["estado_publicacion"],"estilos": (string)[],"estudio_id": string,"fechas_texto": string | null,"hasta": string | null,"id": string,"tipo": Database["public"]['Enums']["tipo_publicacion"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"descripcion"?: string,"desde"?: string | null,"estado"?: Database["public"]['Enums']["estado_publicacion"],"estilos"?: (string)[],"estudio_id": string,"fechas_texto"?: string | null,"hasta"?: string | null,"id"?: string,"tipo": Database["public"]['Enums']["tipo_publicacion"]
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"descripcion"?: string,"desde"?: string | null,"estado"?: Database["public"]['Enums']["estado_publicacion"],"estilos"?: (string)[],"estudio_id"?: string,"fechas_texto"?: string | null,"hasta"?: string | null,"id"?: string,"tipo"?: Database["public"]['Enums']["tipo_publicacion"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "publicaciones_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    }
                  ]
                },"puestos": {
                  Row: {
                    "creado_en": string,"descripcion": string,"estado": Database["public"]['Enums']["estado_publicacion"],"estudio_id": string,"horario": string | null,"id": string,"pago": string | null,"requisitos": (string)[],"tipo": Database["public"]['Enums']["tipo_puesto"],"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"descripcion"?: string,"estado"?: Database["public"]['Enums']["estado_publicacion"],"estudio_id": string,"horario"?: string | null,"id"?: string,"pago"?: string | null,"requisitos"?: (string)[],"tipo": Database["public"]['Enums']["tipo_puesto"],"titulo": string
                  }
                  Update: {
                    "creado_en"?: string,"descripcion"?: string,"estado"?: Database["public"]['Enums']["estado_publicacion"],"estudio_id"?: string,"horario"?: string | null,"id"?: string,"pago"?: string | null,"requisitos"?: (string)[],"tipo"?: Database["public"]['Enums']["tipo_puesto"],"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "puestos_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    }
                  ]
                },"puestos_expo": {
                  Row: {
                    "cupo": number,"exposicion_id": string,"id": string,"moneda": Database["public"]['Enums']["moneda"],"nombre": string,"precio": number,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cupo": number,"exposicion_id": string,"id"?: string,"moneda"?: Database["public"]['Enums']["moneda"],"nombre": string,"precio": number,"tipo": string
                  }
                  Update: {
                    "cupo"?: number,"exposicion_id"?: string,"id"?: string,"moneda"?: Database["public"]['Enums']["moneda"],"nombre"?: string,"precio"?: number,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "puestos_expo_exposicion_id_fkey"
      columns: ["exposicion_id"]
isOneToOne: false
      referencedRelation: "exposiciones"
      referencedColumns: ["id"]
    }
                  ]
                },"recompensas_referido": {
                  Row: {
                    "calificado_en": string,"monto_usd": number,"pagado_en": string | null,"referente_id": string,"referido_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "calificado_en"?: string,"monto_usd"?: number,"pagado_en"?: string | null,"referente_id": string,"referido_id": string
                  }
                  Update: {
                    "calificado_en"?: string,"monto_usd"?: number,"pagado_en"?: string | null,"referente_id"?: string,"referido_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recompensas_referido_referente_id_fkey"
      columns: ["referente_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recompensas_referido_referido_id_fkey"
      columns: ["referido_id"]
isOneToOne: true
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"reportes": {
                  Row: {
                    "autor_id": string,"creado_en": string,"detalle": string,"estado": string,"estudio_id": string | null,"id": string,"motivo": string,"perfil_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id": string,"creado_en"?: string,"detalle"?: string,"estado"?: string,"estudio_id"?: string | null,"id"?: string,"motivo": string,"perfil_id"?: string | null
                  }
                  Update: {
                    "autor_id"?: string,"creado_en"?: string,"detalle"?: string,"estado"?: string,"estudio_id"?: string | null,"id"?: string,"motivo"?: string,"perfil_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "reportes_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reportes_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reportes_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"resenas": {
                  Row: {
                    "autor_id": string,"comentario": string,"creado_en": string,"estudio_id": string | null,"id": string,"postulacion_id": string | null,"puntajes": NonNullable<Json>,"tatuador_id": string | null,"turno_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id": string,"comentario"?: string,"creado_en"?: string,"estudio_id"?: string | null,"id"?: string,"postulacion_id"?: string | null,"puntajes": NonNullable<Json>,"tatuador_id"?: string | null,"turno_id"?: string | null
                  }
                  Update: {
                    "autor_id"?: string,"comentario"?: string,"creado_en"?: string,"estudio_id"?: string | null,"id"?: string,"postulacion_id"?: string | null,"puntajes"?: NonNullable<Json>,"tatuador_id"?: string | null,"turno_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "resenas_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resenas_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resenas_postulacion_id_fkey"
      columns: ["postulacion_id"]
isOneToOne: true
      referencedRelation: "postulaciones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resenas_tatuador_id_fkey"
      columns: ["tatuador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resenas_turno_fk"
      columns: ["turno_id"]
isOneToOne: true
      referencedRelation: "turnos"
      referencedColumns: ["id"]
    }
                  ]
                },"suscripciones": {
                  Row: {
                    "actualizado_en": string,"cancelada_en": string | null,"cotizacion_id": number | null,"cotizacion_venta": number | null,"creado_en": string,"estado": Database["public"]['Enums']["estado_suscripcion"],"id": string,"monto_actualizado_en": string | null,"monto_ars_actual": number | null,"monto_usd": number | null,"mp_init_point": string | null,"mp_preapproval_id": string | null,"perfil_id": string,"periodo_hasta": string | null,"plan_codigo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"cancelada_en"?: string | null,"cotizacion_id"?: number | null,"cotizacion_venta"?: number | null,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_suscripcion"],"id"?: string,"monto_actualizado_en"?: string | null,"monto_ars_actual"?: number | null,"monto_usd"?: number | null,"mp_init_point"?: string | null,"mp_preapproval_id"?: string | null,"perfil_id": string,"periodo_hasta"?: string | null,"plan_codigo": string
                  }
                  Update: {
                    "actualizado_en"?: string,"cancelada_en"?: string | null,"cotizacion_id"?: number | null,"cotizacion_venta"?: number | null,"creado_en"?: string,"estado"?: Database["public"]['Enums']["estado_suscripcion"],"id"?: string,"monto_actualizado_en"?: string | null,"monto_ars_actual"?: number | null,"monto_usd"?: number | null,"mp_init_point"?: string | null,"mp_preapproval_id"?: string | null,"perfil_id"?: string,"periodo_hasta"?: string | null,"plan_codigo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "suscripciones_cotizacion_id_fkey"
      columns: ["cotizacion_id"]
isOneToOne: false
      referencedRelation: "cotizaciones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "suscripciones_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "suscripciones_plan_codigo_fkey"
      columns: ["plan_codigo"]
isOneToOne: false
      referencedRelation: "planes"
      referencedColumns: ["codigo"]
    }
                  ]
                },"turnos": {
                  Row: {
                    "actualizado_en": string,"cancelacion_horas": number,"cliente_id": string,"creado_en": string,"descripcion": string,"duracion_min": number | null,"estado": Database["public"]['Enums']["estado_turno"],"estudio_id": string | null,"id": string,"inicio": string | null,"moneda": Database["public"]['Enums']["moneda"],"notas_tatuador": string,"pago_sena_id": string | null,"precio": number | null,"sena_pct": number,"tatuador_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"cancelacion_horas"?: number,"cliente_id": string,"creado_en"?: string,"descripcion"?: string,"duracion_min"?: number | null,"estado"?: Database["public"]['Enums']["estado_turno"],"estudio_id"?: string | null,"id"?: string,"inicio"?: string | null,"moneda"?: Database["public"]['Enums']["moneda"],"notas_tatuador"?: string,"pago_sena_id"?: string | null,"precio"?: number | null,"sena_pct"?: number,"tatuador_id": string
                  }
                  Update: {
                    "actualizado_en"?: string,"cancelacion_horas"?: number,"cliente_id"?: string,"creado_en"?: string,"descripcion"?: string,"duracion_min"?: number | null,"estado"?: Database["public"]['Enums']["estado_turno"],"estudio_id"?: string | null,"id"?: string,"inicio"?: string | null,"moneda"?: Database["public"]['Enums']["moneda"],"notas_tatuador"?: string,"pago_sena_id"?: string | null,"precio"?: number | null,"sena_pct"?: number,"tatuador_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "turnos_cliente_id_fkey"
      columns: ["cliente_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "turnos_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "turnos_pago_sena_id_fkey"
      columns: ["pago_sena_id"]
isOneToOne: false
      referencedRelation: "pagos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "turnos_tatuador_id_fkey"
      columns: ["tatuador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"verificaciones": {
                  Row: {
                    "creado_en": string,"estado": string,"id": string,"perfil_id": string,"proveedor": string,"referencia": string | null,"resuelta_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"estado"?: string,"id"?: string,"perfil_id": string,"proveedor": string,"referencia"?: string | null,"resuelta_en"?: string | null
                  }
                  Update: {
                    "creado_en"?: string,"estado"?: string,"id"?: string,"perfil_id"?: string,"proveedor"?: string,"referencia"?: string | null,"resuelta_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "verificaciones_perfil_id_fkey"
      columns: ["perfil_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "puntajes_estudios": {
                  Row: {
                    "cantidad": number | null,"estudio_id": string | null,"promedio": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "resenas_estudio_id_fkey"
      columns: ["estudio_id"]
isOneToOne: false
      referencedRelation: "estudios"
      referencedColumns: ["id"]
    }
                  ]
                },"puntajes_tatuadores": {
                  Row: {
                    "cantidad": number | null,"promedio": number | null,"tatuador_id": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "resenas_tatuador_id_fkey"
      columns: ["tatuador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "abrir_conversacion":
{ Args: { "otro": string }; Returns: string
                           },
"aceptar_like":
{ Args: { "de": string,"saludo": string }; Returns: string
                           },
"cambiar_estado_postulacion":
{ Args: { "nuevo": Database["public"]['Enums']["estado_postulacion"],"p_id": string }; Returns: undefined
                           },
"elegir_rol":
{ Args: { "nuevo": Database["public"]['Enums']["rol"] }; Returns: undefined
                           },
"es_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"estudio_de_postulacion":
{ Args: { "p": Omit<Database["public"]['Tables']["postulaciones"]['Row'], Database["public"]['Tables']["postulaciones"]['ComputedFields']> }; Returns: string
                           },
"gestiona_estudio":
{ Args: { "e": string }; Returns: boolean
                           },
"hay_bloqueo":
{ Args: { "a": string,"b": string }; Returns: boolean
                           },
"integra_estudio":
{ Args: { "e": string }; Returns: boolean
                           },
"mi_bandeja":
{ Args: Record<PropertyKey, never>; Returns: {
              "conversacion_id": string,"otro_avatar": string,"otro_id": string,"otro_nombre": string,"sin_leer": boolean,"ultimo_en": string,"ultimo_es_mio": boolean,"ultimo_texto": string
            }[]
                           },
"mi_rol":
{ Args: Record<PropertyKey, never>; Returns: Database["public"]['Enums']["rol"]
                           },
"nuevo_codigo_referido":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"participa":
{ Args: { "c": string }; Returns: boolean
                           },
"puede_escribir_archivo":
{ Args: { "bucket": string,"ruta": string }; Returns: boolean
                           },
"puede_postularse":
{ Args: { "p": Omit<Database["public"]['Tables']["postulaciones"]['Row'], Database["public"]['Tables']["postulaciones"]['ComputedFields']> }; Returns: boolean
                           },
"puede_vender":
{ Args: { "uid"?: string }; Returns: boolean
                           },
"tiene_membresia":
{ Args: { "uid"?: string }; Returns: boolean
                           },
"tiene_rol":
{ Args: { "r": Database["public"]['Enums']["rol"] }; Returns: boolean
                           }
          }
          Enums: {
            "estado_pago": "pendiente"|"aprobado"|"retenido"|"liberado"|"rechazado"|"reembolsado"|"cancelado","estado_postulacion": "pendiente"|"preaprobada"|"confirmada"|"rechazada"|"retirada"|"completada","estado_publicacion": "borrador"|"publicada"|"cerrada","estado_suscripcion": "pendiente"|"activa"|"pausada"|"cancelada"|"vencida","estado_turno": "cotizacion"|"reservado"|"confirmado"|"realizado"|"cancelado"|"disputa","moneda": "USD"|"ARS","rol": "tatuador"|"estudio"|"tatuador_estudio"|"cliente"|"aprendiz"|"tienda"|"organizador","rol_equipo": "dueno"|"admin"|"tatuador"|"encargado"|"aprendiz","tipo_contenido": "seminario_pago"|"seminario_gratis"|"ebook"|"video"|"blog","tipo_pago": "membresia"|"sena"|"curso"|"puesto_expo"|"pedido"|"propina"|"impulso","tipo_publicacion": "guest"|"residencia","tipo_puesto": "encargado"|"aprendiz"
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
            "estado_pago": ["pendiente", "aprobado", "retenido", "liberado", "rechazado", "reembolsado", "cancelado"],"estado_postulacion": ["pendiente", "preaprobada", "confirmada", "rechazada", "retirada", "completada"],"estado_publicacion": ["borrador", "publicada", "cerrada"],"estado_suscripcion": ["pendiente", "activa", "pausada", "cancelada", "vencida"],"estado_turno": ["cotizacion", "reservado", "confirmado", "realizado", "cancelado", "disputa"],"moneda": ["USD", "ARS"],"rol": ["tatuador", "estudio", "tatuador_estudio", "cliente", "aprendiz", "tienda", "organizador"],"rol_equipo": ["dueno", "admin", "tatuador", "encargado", "aprendiz"],"tipo_contenido": ["seminario_pago", "seminario_gratis", "ebook", "video", "blog"],"tipo_pago": ["membresia", "sena", "curso", "puesto_expo", "pedido", "propina", "impulso"],"tipo_publicacion": ["guest", "residencia"],"tipo_puesto": ["encargado", "aprendiz"]
          }
        }
} as const
