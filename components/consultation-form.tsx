"use client"

import type { ConsultationData } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, ArrowRight, Briefcase, Check, FileText, Mail, PhoneIcon, User } from "lucide-react"
import type React from "react"
import { useState } from "react"

interface ConsultationFormProps {
  onSubmit: (data: ConsultationData) => void
}

const STEPS = [
  { title: "Personal Info", description: "Tell us about yourself" },
  { title: "Contact", description: "How can we reach you?" },
  { title: "Additional Info", description: "Help us prepare for your call" },
]

export default function ConsultationForm({ onSubmit }: ConsultationFormProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<ConsultationData>({
    name: "",
    email: "",
    phone: "",
    occupation: "",
    requirements: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [slideDirection, setSlideDirection] = useState<"left" | "right">("right")

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {}

    if (step === 0) {
      if (!formData.name.trim()) newErrors.name = "Please enter your name"
      if (!formData.email.trim()) {
        newErrors.email = "Please enter your email"
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Please enter a valid email"
      }
    } else if (step === 1) {
      if (!formData.phone.trim()) {
        newErrors.phone = "Please enter your phone number"
      } else {
        // Validate phone - should be 10 digits (with or without +91)
        const cleanPhone = formData.phone.replace(/\D/g, "")
        if (cleanPhone.length < 10) {
          newErrors.phone = "Please enter a valid 10-digit phone number"
        }
      }
    }
    // Step 2 is optional

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setSlideDirection("right")
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1))
    }
  }

  const handleBack = () => {
    setSlideDirection("left")
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateStep(currentStep)) {
      onSubmit(formData)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-5">
            {/* Name Field */}
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <User className="w-4 h-4 text-[#5170ff]" />
                Full Name <span className="text-red-500">*</span>
              </label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleInputChange}
                onFocus={() => setFocusedField("name")}
                onBlur={() => setFocusedField(null)}
                className={`bg-white border text-black placeholder:text-gray-400 rounded-lg h-12 px-4 transition-all text-base ${
                  focusedField === "name" ? "border-[#5170ff] ring-2 ring-[#5170ff]/20" : 
                  errors.name ? "border-red-400" : "border-gray-300"
                } hover:border-gray-400 focus:border-[#5170ff]`}
              />
              {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#5170ff]" />
                Email Address <span className="text-red-500">*</span>
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleInputChange}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                className={`bg-white border text-black placeholder:text-gray-400 rounded-lg h-12 px-4 transition-all text-base ${
                  focusedField === "email" ? "border-[#5170ff] ring-2 ring-[#5170ff]/20" : 
                  errors.email ? "border-red-400" : "border-gray-300"
                } hover:border-gray-400 focus:border-[#5170ff]`}
              />
              {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
            </div>
          </div>
        )

      case 1:
        return (
          <div className="space-y-5">
            {/* Phone Field */}
            <div className="space-y-2">
              <label htmlFor="phone" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <PhoneIcon className="w-4 h-4 text-[#5170ff]" />
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">+91</span>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={handleInputChange}
                  onFocus={() => setFocusedField("phone")}
                  onBlur={() => setFocusedField(null)}
                  className={`bg-white border text-black placeholder:text-gray-400 rounded-lg h-12 pl-14 pr-4 transition-all text-base ${
                    focusedField === "phone" ? "border-[#5170ff] ring-2 ring-[#5170ff]/20" : 
                    errors.phone ? "border-red-400" : "border-gray-300"
                  } hover:border-gray-400 focus:border-[#5170ff]`}
                />
              </div>
              {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
              <p className="text-xs text-gray-500">We'll call you at this number for your consultation</p>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-5">
            {/* Occupation Field */}
            <div className="space-y-2">
              <label htmlFor="occupation" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#5170ff]" />
                Occupation
              </label>
              <Input
                id="occupation"
                name="occupation"
                type="text"
                placeholder="Your job title or role"
                value={formData.occupation}
                onChange={handleInputChange}
                onFocus={() => setFocusedField("occupation")}
                onBlur={() => setFocusedField(null)}
                className={`bg-white border text-black placeholder:text-gray-400 rounded-lg h-12 px-4 transition-all text-base ${
                  focusedField === "occupation" ? "border-[#5170ff] ring-2 ring-[#5170ff]/20" : "border-gray-300"
                } hover:border-gray-400 focus:border-[#5170ff]`}
              />
            </div>

            {/* Requirements Field */}
            <div className="space-y-2">
              <label htmlFor="requirements" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#5170ff]" />
                Additional Notes
              </label>
              <textarea
                id="requirements"
                name="requirements"
                placeholder="Tell us about your specific needs or questions..."
                value={formData.requirements}
                onChange={handleInputChange}
                onFocus={() => setFocusedField("requirements")}
                onBlur={() => setFocusedField(null)}
                rows={4}
                className={`w-full px-4 py-3 rounded-lg bg-white border text-black placeholder:text-gray-400 resize-none transition-all text-base ${
                  focusedField === "requirements" ? "border-[#5170ff] ring-2 ring-[#5170ff]/20" : "border-gray-300"
                } hover:border-gray-400 focus:border-[#5170ff] focus:outline-none`}
              />
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 bg-white">
      <div className="w-full max-w-xl animate-fadeInUp">
        {/* Header */}
        <div className="mb-6 sm:mb-8 text-center">
          <h1 className="text-2xl sm:text-4xl font-bold text-black mb-2 sm:mb-3">Expert Consultation</h1>
          <p className="text-gray-600 text-sm sm:text-base">Connect with our team for personalized guidance</p>
        </div>

        {/* Step Indicator */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between relative">
            {/* Progress bar background */}
            <div className="absolute top-4 sm:top-5 left-0 right-0 h-0.5 sm:h-1 bg-gray-200 rounded-full"></div>
            {/* Progress bar fill */}
            <div 
              className="absolute top-4 sm:top-5 left-0 h-0.5 sm:h-1 bg-[#5170ff] rounded-full transition-all duration-500"
              style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
            ></div>

            {STEPS.map((step, index) => (
              <div key={index} className="relative z-10 flex flex-col items-center">
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-semibold text-sm sm:text-base transition-all duration-300 ${
                    index < currentStep
                      ? "bg-[#5170ff] text-white"
                      : index === currentStep
                      ? "bg-[#5170ff] text-white ring-4 ring-[#5170ff]/20"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {index < currentStep ? <Check className="w-4 h-4 sm:w-5 sm:h-5" /> : index + 1}
                </div>
                <div className="mt-1.5 sm:mt-2 text-center">
                  <p className={`text-xs sm:text-sm font-medium ${index === currentStep ? "text-[#5170ff]" : "text-gray-500"}`}>
                    {step.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <Card className="border border-gray-200 bg-white shadow-lg rounded-2xl overflow-hidden">
          <CardContent className="p-4 sm:p-6 md:p-8">
            {/* Step Description */}
            <div className="mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-semibold text-black mb-0.5 sm:mb-1">{STEPS[currentStep].title}</h2>
              <p className="text-gray-500 text-sm sm:text-base">{STEPS[currentStep].description}</p>
            </div>

            {/* Form Content with animation */}
            <form onSubmit={handleSubmit}>
              <div 
                key={currentStep}
                className={`animate-slideIn`}
                style={{ 
                  animation: `slideIn${slideDirection === "right" ? "Right" : "Left"} 0.3s ease-out`
                }}
              >
                {renderStepContent()}
              </div>

              {/* Navigation Buttons */}
              <div className="flex gap-2 sm:gap-3 mt-6 sm:mt-8">
                {currentStep > 0 && (
                  <Button
                    type="button"
                    onClick={handleBack}
                    variant="outline"
                    className="flex-1 h-10 sm:h-12 font-medium text-sm sm:text-base border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg"
                  >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back
                  </Button>
                )}
                
                {currentStep < STEPS.length - 1 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 h-10 sm:h-12 bg-[#5170ff] hover:bg-[#3d5acc] text-white font-medium text-sm sm:text-base rounded-lg"
                  >
                    Next
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="flex-1 h-10 sm:h-12 bg-[#5170ff] hover:bg-[#3d5acc] text-white font-medium text-sm sm:text-base rounded-lg"
                  >
                    <PhoneIcon className="w-5 h-5 mr-2" />
                    Start Consultation
                  </Button>
                )}
              </div>
            </form>

            {/* Footer text */}
            <p className="text-[10px] sm:text-xs text-gray-500 text-center mt-4 sm:mt-6 leading-relaxed">
              By submitting, you agree to receive a call for your consultation.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Animation styles */}
      <style jsx>{`
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  )
}
