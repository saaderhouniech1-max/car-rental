"use client"

import { ScrollReveal } from "@/components/scroll-reveal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Zap, Brain, Shield, Rocket, Mail, Phone, MapPin, Github, Twitter, Linkedin, Instagram } from "lucide-react"
import Link from "next/link"

export function FuturisticFooter() {
  return (
    <footer className="relative z-10 bg-gradient-to-t from-black via-gray-900 to-transparent">
      {/* Neural Network Background */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full">
          <defs>
            <pattern id="neural-grid" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <circle cx="50" cy="50" r="2" fill="#06b6d4" opacity="0.5" />
              <line x1="50" y1="50" x2="100" y2="0" stroke="#8b5cf6" strokeWidth="1" opacity="0.3" />
              <line x1="50" y1="50" x2="0" y2="100" stroke="#06b6d4" strokeWidth="1" opacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#neural-grid)" />
        </svg>
      </div>

      <div className="relative container mx-auto px-4 py-16">
        {/* Main Footer Content */}
        <div className="grid lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Section */}
          <ScrollReveal>
            <div className="lg:col-span-2">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-2xl flex items-center justify-center">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <div>
                  <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    NasLaan AI
                  </div>
                  <div className="text-cyan-400 text-sm">Next-Generation Mobility Platform</div>
                </div>
              </div>

              <p className="text-white/70 leading-relaxed mb-8 max-w-md">
                Revolutionizing transportation through artificial intelligence, quantum computing, and neural networks.
                Experience the future of car rental today.
              </p>

              {/* Newsletter Signup */}
              <div className="space-y-4">
                <h4 className="text-white font-bold">Join the Neural Network</h4>
                <div className="flex space-x-3">
                  <Input
                    placeholder="Enter your neural ID (email)"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-cyan-400"
                  />
                  <Button className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-6">
                    <Mail className="h-4 w-4 mr-2" />
                    Connect
                  </Button>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* AI Services */}
          <ScrollReveal delay={100}>
            <div>
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <Brain className="h-5 w-5 text-cyan-400 mr-2" />
                AI Services
              </h3>
              <ul className="space-y-3">
                {[
                  "Neural Car Matching",
                  "Quantum Booking System",
                  "Predictive Pricing AI",
                  "Voice Assistant",
                  "AR Vehicle Preview",
                  "Smart Recommendations",
                  "Real-time Analytics",
                  "Autonomous Fleet",
                ].map((service) => (
                  <li key={service}>
                    <Link
                      href="#"
                      className="text-white/70 hover:text-cyan-400 transition-colors text-sm flex items-center"
                    >
                      <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full mr-3"></div>
                      {service}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          {/* Quantum Support */}
          <ScrollReveal delay={200}>
            <div>
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <Shield className="h-5 w-5 text-purple-400 mr-2" />
                Quantum Support
              </h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-green-400" />
                  <div>
                    <p className="text-white font-medium">Neural Hotline</p>
                    <p className="text-white/60 text-sm">+1 (555) QUANTUM</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-blue-400" />
                  <div>
                    <p className="text-white font-medium">AI Support</p>
                    <p className="text-white/60 text-sm">neural@naslaan.ai</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-red-400" />
                  <div>
                    <p className="text-white font-medium">Quantum HQ</p>
                    <p className="text-white/60 text-sm">Silicon Valley, CA</p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Rocket className="h-4 w-4 text-purple-400" />
                    <span className="text-purple-400 font-medium text-sm">24/7 AI Support</span>
                  </div>
                  <p className="text-white/70 text-sm">
                    Our neural network never sleeps. Get instant support from our AI assistants.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Technology Stats */}
        <ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16 p-8 bg-gradient-to-r from-cyan-900/20 to-purple-900/20 rounded-2xl border border-white/10">
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400 mb-2">99.9%</div>
              <div className="text-white/60 text-sm">AI Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400 mb-2">2.3s</div>
              <div className="text-white/60 text-sm">Neural Response</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">247</div>
              <div className="text-white/60 text-sm">Quantum Nodes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400 mb-2">∞</div>
              <div className="text-white/60 text-sm">Possibilities</div>
            </div>
          </div>
        </ScrollReveal>

        {/* Social Links & Copyright */}
        <ScrollReveal>
          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/10">
            <div className="flex items-center space-x-6 mb-6 md:mb-0">
              <div className="flex space-x-4">
                {[
                  { icon: Twitter, color: "hover:text-blue-400" },
                  { icon: Linkedin, color: "hover:text-blue-600" },
                  { icon: Github, color: "hover:text-gray-400" },
                  { icon: Instagram, color: "hover:text-pink-400" },
                ].map((social, index) => {
                  const Icon = social.icon
                  return (
                    <Link
                      key={index}
                      href="#"
                      className={`w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white/60 ${social.color} transition-all duration-300 hover:scale-110 hover:bg-white/20`}
                    >
                      <Icon className="h-5 w-5" />
                    </Link>
                  )
                })}
              </div>
            </div>

            <div className="text-center md:text-right">
              <p className="text-white/60 text-sm mb-2">© 2024 NasLaan AI. All rights reserved.</p>
              <p className="text-white/40 text-xs">Powered by Quantum Computing & Neural Networks</p>
            </div>
          </div>
        </ScrollReveal>

        {/* Floating Elements */}
        <div className="absolute top-10 right-10 w-20 h-20 bg-gradient-to-r from-cyan-400/20 to-purple-400/20 rounded-full animate-pulse"></div>
        <div className="absolute bottom-10 left-10 w-16 h-16 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full animate-bounce"></div>
      </div>
    </footer>
  )
}
