import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Clock, ArrowRight, ShoppingBag } from "lucide-react";

export default function FeaturesSection() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold">
            Nos prochaines fonctionnalités
          </h2>
          <p className="text-lg text-muted-foreground max-w-[600px] mx-auto">
            Découvrez les modules que nous développons pour enrichir l'expérience de nos membres
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Forum de discussion */}
          <Card className="relative group hover:shadow-lg transition-all duration-300">
            <div className="absolute top-4 right-4 px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
              Bientôt
            </div>
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <CardTitle>Forum de Discussion</CardTitle>
              <CardDescription>
                Un espace d'échange pour tous les membres de l'association
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Discussions thématiques organisées</li>
                <li>• Système de modération intégré</li>
                <li>• Notifications en temps réel</li>
                <li>• Recherche avancée dans les discussions</li>
              </ul>
              <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                En savoir plus
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Gestion des événements */}
          <Card className="relative group hover:shadow-lg transition-all duration-300">
            <div className="absolute top-4 right-4 px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full">
              En développement
            </div>
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle>Gestion d'Événements</CardTitle>
              <CardDescription>
                Organisez et participez aux activités de l'association
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Calendrier interactif complet</li>
                <li>• Inscription en ligne aux événements</li>
                <li>• Gestion des bénévoles</li>
                <li>• Rappels automatiques</li>
              </ul>
              <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                En savoir plus
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Espace membres */}
          <Card className="relative group hover:shadow-lg transition-all duration-300">
            <div className="absolute top-4 right-4 px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
              Planifié
            </div>
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <CardTitle>Espace Membres</CardTitle>
              <CardDescription>
                Un portail personnalisé pour chaque membre
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Profil personnel personnalisable</li>
                <li>• Historique des participations</li>
                <li>• Documents et ressources privées</li>
                <li>• Messagerie interne</li>
              </ul>
              <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                En savoir plus
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Shop - Non implémenté */}
          <Card className="relative group hover:shadow-lg transition-all duration-300">
            <div className="absolute top-4 right-4 px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
              Bientôt
            </div>
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-pink-100 flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-pink-600" />
              </div>
              <CardTitle>Shop</CardTitle>
              <CardDescription>
                Une boutique en ligne pour nos vêtements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Collection de vêtements de l'association</li>
                <li>• Paiement sécurisé en ligne</li>
                <li>• Livraison et retrait sur place</li>
                <li>• Gestion du stock en temps réel</li>
              </ul>
              <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                En savoir plus
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
