"use client"

import type { ConsultationData } from "@/app/page"
import { Check, User } from "lucide-react"
import type React from "react"
import { useState } from "react"

interface ConsultationFormProps {
  onSubmit: (data: ConsultationData) => void
}

export default function ConsultationForm({ onSubmit }: ConsultationFormProps) {
  const [formData, setFormData] = useState<ConsultationData>({
    phone: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [focusedField, setFocusedField] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}



    if (!formData.phone.trim()) {
      newErrors.phone = "Please enter your phone number"
    } else {
      const cleanPhone = formData.phone.replace(/\D/g, "")
      if (cleanPhone.length < 5) {
        newErrors.phone = "Please enter a valid phone number with country code"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(formData)
    }
  }

  return (
    <div className="w-full max-w-[520px]">
      <div className="overflow-hidden rounded-2xl border border-theme-secondary bg-theme-panel">

        {/* Header */}
        <div className="px-8 py-7 border-b border-theme-secondary">
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-theme-primary">
                Solyrix Agents Demo
              </h1>
              <p className="text-sm text-theme-muted">
                Enter your details to get started.
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            {/* Personal Info Group */}
            <div className="space-y-4">


              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Phone <span className="text-red-400">*</span></label>
                <div className="relative">
                  <input
                    name="phone"
                    type="tel"
                    placeholder="+1 234 567 8900"
                    value={formData.phone}
                    onChange={handleInputChange}
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField(null)}
                    className={`w-full bg-theme-tertiary/50 border text-theme-primary placeholder:text-theme-muted rounded-lg h-9 px-3 transition-all text-xs focus:outline-none ${focusedField === "phone" ? "border-primary-500 ring-1 ring-primary-500/20" :
                      errors.phone ? "border-red-500/50" : "border-theme-secondary"
                      }`}
                  />
                </div>
                {errors.phone && <p className="text-[10px] text-red-400">{errors.phone}</p>}
              </div>

            </div>

            <button
              type="submit"
              className="w-full flex flex-row items-center justify-center text-xs font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 active:scale-[0.97] bg-primary-600 hover:bg-primary-500 text-white shadow-sm mt-2 group"
            >
              Start Session
            </button>

          </form>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-theme-muted">
        By connecting, you agree to our consultation policy.
      </p>
    </div>
  )
}
