'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, Loader2, Upload } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { memberSchema, type MemberFormValues } from '@/lib/validations'
import type { MemberRow } from '@/types/database'

interface Props {
  familyId: string
  existing?: MemberRow
  onClose:  () => void
  onSaved:  () => void
}

export default function MemberForm({ familyId, existing, onClose, onSaved }: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [photoFile,    setPhotoFile]    = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(existing?.photo_url ?? null)
  const [uploading,    setUploading]    = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<MemberFormValues>({
      resolver: zodResolver(memberSchema),
      defaultValues: existing ? {
        first_name:  existing.first_name,
        last_name:   existing.last_name  ?? '',
        nickname:    existing.nickname   ?? '',
        gender:      existing.gender,
        birth_date:  existing.birth_date ?? '',
        death_date:  existing.death_date ?? '',
        birth_place: existing.birth_place ?? '',
        bio:         existing.bio ?? '',
        is_alive:    existing.is_alive,
      } : { gender: 'unknown', is_alive: true },
    })

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  async function uploadPhoto(): Promise<string | null> {
    if (!photoFile) return null
    const ext  = photoFile.name.split('.').pop()
    const path = `member-photos/${familyId}/${Date.now()}.${ext}`

    const { error } = await supabase.storage
      .from('member-photos')
      .upload(path, photoFile, { upsert: true })

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('member-photos')
      .getPublicUrl(path)

    return publicUrl
  }

  async function onSubmit(values: MemberFormValues) {
    setUploading(true)
    try {
      const photoUrl = photoFile ? await uploadPhoto() : undefined

      const payload = {
        ...values,
        family_id:  familyId,
        last_name:  values.last_name  || null,
        nickname:   values.nickname   || null,
        birth_date: values.birth_date || null,
        death_date: values.death_date || null,
        birth_place:values.birth_place|| null,
        bio:        values.bio        || null,
        ...(photoUrl ? { photo_url: photoUrl } : {}),
      }

      if (existing) {
        const { error } = await supabase
          .from('members')
          .update(payload)
          .eq('id', existing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('members').insert(payload)
        if (error) throw error
      }

      router.refresh()
      onSaved()
    } catch (err) {
      console.error(err)
    } finally {
      setUploading(false)
    }
  }

  const inputCls = 'w-full bg-background border border-input rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

  return (
    <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-xl overflow-y-auto max-h-[90vh]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <h2 className="font-semibold">{existing ? 'Edit person' : 'Add person'}</h2>
        <button onClick={onClose} className="w-7 h-7 rounded-full hover:bg-accent flex items-center justify-center transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
        {/* Photo upload */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
            {photoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <Upload className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1">Photo</label>
            <label className="text-xs bg-accent hover:bg-accent/70 px-3 py-1.5 rounded-lg cursor-pointer transition-colors">
              Choose image
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Name row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">First name *</label>
            <input {...register('first_name')} className={inputCls} />
            {errors.first_name && <p className="text-xs text-destructive mt-0.5">{errors.first_name.message}</p>}
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Last name</label>
            <input {...register('last_name')} className={inputCls} />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-1">Nickname</label>
          <input {...register('nickname')} className={inputCls} placeholder="Optional" />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-1">Gender</label>
          <select {...register('gender')} className={inputCls}>
            <option value="unknown">Unknown</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Birth date</label>
            <input type="date" {...register('birth_date')} className={inputCls} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Death date</label>
            <input type="date" {...register('death_date')} className={inputCls} />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-1">Birth place</label>
          <input {...register('birth_place')} className={inputCls} placeholder="City, Country" />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground block mb-1">Bio</label>
          <textarea
            {...register('bio')}
            rows={3}
            className={inputCls + ' resize-none'}
            placeholder="A brief note about this person…"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_alive"
            {...register('is_alive')}
            className="rounded"
          />
          <label htmlFor="is_alive" className="text-sm">Currently alive</label>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-border rounded-xl py-2.5 text-sm hover:bg-accent transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || uploading}
            className="flex-1 bg-primary text-primary-foreground rounded-xl py-2.5 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {(isSubmitting || uploading) && <Loader2 className="h-4 w-4 animate-spin" />}
            {existing ? 'Save changes' : 'Add person'}
          </button>
        </div>
      </form>
    </div>
  )
}
