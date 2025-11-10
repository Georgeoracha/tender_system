import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Users, TrendingUp, Award, CheckCircle, Clock, Shield, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-tender.jpg";
import consultingImage from "@/assets/consulting-illustration.jpg";
import workflowImage from "@/assets/tender-workflow.jpg";

import amsolLogo from "./amsol.png";

const Landing = () => {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b z-50">
        <div className="container flex h-16 items-center justify-between">
                  <div className="flex items-center gap-2">

                      <div className="flex justify-center mb-2">
                          <div className="relative">
                              <div className="absolute -inset-2 bg-gradient-to-tr from-sky-400 to-amber-400 blur-md opacity-25 animate-pulse"></div>
                              <img
                                  src={amsolLogo}
                                  alt="AMSOL Logo"
                                  className="relative h-20 w-20 object-contain mx-auto animate-float"
                              />
                          </div>
                      </div>


                      <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">Africa Management Solutions Limited(AMSOL)</h1>

          </div>
          <Link to="/login">
            <Button variant="default" className="bg-accent hover:bg-accent-light text-accent-foreground font-semibold">
              Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10" />
        <div className="container relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <h2 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Streamline Your <span className="text-primary">Tender Management</span> Process
              </h2>
              <p className="text-xl text-muted-foreground mb-8">
                Transform your tender operations with our comprehensive management system. Simplify procurement, enhance collaboration, and win more contracts with intelligent automation.
              </p>
              <div className="flex gap-4">
                <Link to="/login">
                  <Button size="lg" className="bg-primary hover:bg-primary-dark text-primary-foreground shadow-primary">
                    Get Started
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/10">
                  Learn More
                </Button>
              </div>
            </div>
            <div className="animate-slide-up">
              <img 
                src={heroImage} 
                alt="Professional team collaborating on tender management" 
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-16 animate-fade-in">
            <h3 className="text-4xl font-bold mb-4">Powerful Features for Success</h3>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to manage tenders efficiently and win more contracts
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: FileText, title: "Tender Management", desc: "Create, track, and manage all your tenders in one place" },
              { icon: Users, title: "Vendor Management", desc: "Organize and evaluate vendors with comprehensive profiles" },
              { icon: TrendingUp, title: "Smart Analytics", desc: "Gain insights with real-time reports and dashboards" },
              { icon: Award, title: "Contract Tracking", desc: "Monitor contract performance and compliance effortlessly" },
              { icon: Clock, title: "Deadline Alerts", desc: "Never miss a submission with automated reminders" },
              { icon: Shield, title: "Secure Platform", desc: "Enterprise-grade security for your sensitive data" },
              { icon: CheckCircle, title: "Evaluation System", desc: "Structured scoring and comparison tools" },
              { icon: Zap, title: "Quick Processing", desc: "Accelerate your procurement cycle significantly" }
            ].map((feature, idx) => (
              <Card key={idx} className="hover:shadow-lg transition-all hover:-translate-y-1">
                <CardContent className="pt-6">
                  <feature.icon className="h-12 w-12 text-primary mb-4" />
                  <h4 className="text-lg font-semibold mb-2">{feature.title}</h4>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* HR Consulting Section */}
      <section className="py-20">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <img 
                src={consultingImage} 
                alt="HR consulting and business collaboration" 
                className="rounded-2xl shadow-xl animate-float"
              />
            </div>
            <div className="order-1 lg:order-2">
              <h3 className="text-4xl font-bold mb-6">Expert HR Consulting Services</h3>
              <p className="text-lg text-muted-foreground mb-6">
                Beyond tender management, we offer comprehensive human resource consulting to help your organization thrive. Our experts provide strategic guidance on recruitment, training, and organizational development.
              </p>
              <ul className="space-y-4">
                {[
                  "Recruitment & Talent Acquisition",
                  "Performance Management Systems",
                  "Training & Development Programs",
                  "HR Policy & Compliance",
                  "Organizational Restructuring"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-4xl font-bold mb-6">Simplified Tender Workflow</h3>
              <p className="text-lg text-muted-foreground mb-6">
                Our intelligent system guides you through every step of the tender process, from creation to contract award. Automate repetitive tasks and focus on strategic decision-making.
              </p>
              <div className="space-y-4">
                {[
                  { step: "1", title: "Create Tender", desc: "Define requirements and specifications" },
                  { step: "2", title: "Invite Vendors", desc: "Send invitations to qualified suppliers" },
                  { step: "3", title: "Evaluate Bids", desc: "Score and compare submissions systematically" },
                  { step: "4", title: "Award Contract", desc: "Select winner and manage contracts" }
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-start">
                    <div className="bg-accent text-accent-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">{item.title}</h4>
                      <p className="text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <img 
                src={workflowImage} 
                alt="Tender management workflow diagram" 
                className="rounded-2xl shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-hero text-primary-foreground">
        <div className="container text-center">
          <h3 className="text-4xl font-bold mb-6">Ready to Transform Your Tender Process?</h3>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join hundreds of organizations already streamlining their procurement with TenderPro
          </p>
          <Link to="/login">
            <Button size="lg" className="bg-accent hover:bg-accent-light text-accent-foreground font-semibold shadow-accent">
              Start Free Trial
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t bg-secondary text-secondary-foreground">
        <div className="container text-center">
          <p>&copy; 2025 TenderPro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
