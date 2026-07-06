import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Phone, Mail, Clock, ExternalLink } from "lucide-react";

export default function HelplinePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8">
      <div className="max-w-md w-full space-y-6">
        
        {/* Header Section */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Need Help?</h1>
          <p className="text-slate-500">We're here to assist you with your learning journey.</p>
        </div>

        {/* Contact Card */}
        <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md rounded-3xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <MessageCircle className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-white text-2xl">Suvo Biswas</CardTitle>
            <p className="text-indigo-100 text-sm">Instructor & Support Lead</p>
          </CardHeader>
          
          <CardContent className="p-8 space-y-6">
            <div className="space-y-4">
              <ContactItem 
                icon={<Phone className="w-5 h-5" />} 
                label="Mobile & WhatsApp" 
                value="01946504858" 
                href="https://wa.me/8801946504858" 
              />
              <ContactItem 
                icon={<Mail className="w-5 h-5" />} 
                label="Email Support" 
                value="suvobiswassuvo01@gmail.com" 
                href="mailto:suvobiswassuvo01@gmail.com" 
              />
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                <Clock className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Office Hours</p>
                  <p className="text-slate-700 font-medium">9:00 AM - 9:00 PM (GMT+6)</p>
                </div>
              </div>
            </div>

            <Button className="w-full h-14 rounded-xl text-lg bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200">
              Contact on WhatsApp <ExternalLink className="ml-2 w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ContactItem({ icon, label, value, href }) {
  return (
    <a href={href} target="_blank" className="flex items-center gap-4 group cursor-pointer">
      <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-slate-800 font-semibold">{value}</p>
      </div>
    </a>
  );
}