# Page des Événements - Installation et Configuration

## 📦 Dépendances à installer

Pour que la page des événements fonctionne correctement, vous devez installer les packages suivants :

### Dans le conteneur Docker frontend

```bash
docker-compose exec frontend npm install @radix-ui/react-alert-dialog date-fns
```

Ou si vous développez localement sans Docker :

```bash
cd frontend
npm install @radix-ui/react-alert-dialog date-fns
```

## 📁 Structure créée

```
frontend/src/
├── app/events/
│   ├── page.tsx                    # Page principale des événements
│   └── [id]/
│       └── page.tsx                # Page de détail d'un événement
├── components/events/
│   ├── EventCard.tsx               # Carte d'événement
│   ├── EventDetails.tsx            # Détails complets d'un événement
│   ├── EventFilters.tsx            # Filtres de recherche
│   ├── CreateEventDialog.tsx       # Formulaire de création
│   └── index.ts                    # Exports
├── components/ui/
│   └── alert-dialog.tsx            # Composant AlertDialog ShadCN
├── types/index.ts                  # Types Event ajoutés
└── lib/api.ts                      # Méthodes API ajoutées
```

## ✨ Fonctionnalités implémentées

### Page principale (`/events`)
- ✅ Liste de tous les événements
- ✅ Filtres de recherche avancés :
  - Recherche par titre, description, lieu
  - Afficher/masquer les événements passés
  - Filtrer "Mes événements uniquement"
  - Tri par date, participants ou titre
- ✅ Bouton de création d'événement
- ✅ États vides avec messages appropriés
- ✅ Protection : redirection vers login si non connecté

### Page de détail (`/events/[id]`)
- ✅ Affichage complet de l'événement
- ✅ Liste des participants
- ✅ Actions selon le rôle :
  - **Organisateur** : Modifier et Supprimer l'événement
  - **Participant** : Se désinscrire
  - **Non-participant** : S'inscrire
- ✅ Gestion des événements complets
- ✅ Gestion des événements passés
- ✅ Dialog de confirmation pour la suppression

### Composant CreateEventDialog
- ✅ Formulaire complet avec validation Zod
- ✅ Champs :
  - Titre (requis)
  - Description
  - Date et heure de début (requis)
  - Date et heure de fin
  - Lieu
  - Nombre max de participants
  - Public/Privé (switch)
- ✅ Gestion des erreurs
- ✅ Toast de confirmation

### Composant EventCard
- ✅ Affichage compact d'un événement
- ✅ Badges pour statut (Public/Privé, Complet)
- ✅ Informations essentielles :
  - Date et heure
  - Lieu
  - Nombre de participants
  - Organisateur
- ✅ Bouton vers la page de détail

### Composant EventFilters
- ✅ Barre de recherche
- ✅ Sélecteur de tri
- ✅ Switches pour options de filtrage
- ✅ Mise à jour en temps réel

### Composant EventDetails
- ✅ Vue détaillée complète
- ✅ Liste des participants avec avatars
- ✅ Actions contextuelles
- ✅ Badges de statut

## 🔌 API Endpoints utilisés

Les méthodes suivantes ont été ajoutées dans `lib/api.ts` :

```typescript
// Récupérer tous les événements
apiService.getEvents(): Promise<Event[]>

// Récupérer un événement spécifique
apiService.getEvent(id: number): Promise<Event>

// Créer un événement
apiService.createEvent(data: CreateEventData): Promise<Event>

// Modifier un événement
apiService.updateEvent(id: number, data: UpdateEventData): Promise<Event>

// Supprimer un événement
apiService.deleteEvent(id: number): Promise<void>

// Rejoindre un événement
apiService.joinEvent(eventId: number): Promise<any>

// Mettre à jour sa participation
apiService.updateParticipation(eventId: number, status: ParticipationStatus): Promise<any>

// Quitter un événement
apiService.leaveEvent(eventId: number): Promise<void>

// Récupérer ses événements
apiService.getMyEvents(): Promise<Event[]>
```

## 🎨 Design avec ShadCN

Tous les composants utilisent la bibliothèque ShadCN/ui :
- `Card`, `CardContent`, `CardHeader`, etc.
- `Button`
- `Badge`
- `Dialog`
- `AlertDialog`
- `Form`, `FormField`, `FormControl`
- `Input`, `Textarea`
- `Select`
- `Switch`
- `Separator`
- `Avatar`
- `Label`

## 🚀 Prochaines étapes

Pour utiliser cette page :

1. **Installer les dépendances** :
   ```bash
   docker-compose exec frontend npm install @radix-ui/react-alert-dialog date-fns
   docker-compose restart frontend
   ```

2. **Vérifier que le backend est prêt** :
   - Le module `events` doit être configuré dans NestJS
   - Les routes doivent être accessibles
   - Les migrations Prisma doivent être appliquées

3. **Accéder à la page** :
   - Liste des événements : http://localhost:3000/events
   - Détail d'un événement : http://localhost:3000/events/[id]

4. **Créer des événements de test** :
   - Se connecter avec un compte
   - Cliquer sur "Créer un événement"
   - Remplir le formulaire

## 🐛 Résolution de problèmes

### Erreur : Cannot find module '@radix-ui/react-alert-dialog'
**Solution** : Installer la dépendance manquante
```bash
docker-compose exec frontend npm install @radix-ui/react-alert-dialog
docker-compose restart frontend
```

### Erreur : date-fns is not defined
**Solution** : Installer date-fns
```bash
docker-compose exec frontend npm install date-fns
docker-compose restart frontend
```

### Les événements ne s'affichent pas
**Causes possibles** :
1. Le backend n'est pas démarré
2. Les routes API ne sont pas configurées
3. L'utilisateur n'est pas connecté

**Solution** :
- Vérifier les logs : `docker-compose logs backend`
- Vérifier que l'URL API est correcte dans `.env`
- Se connecter avec un compte valide

### Erreur 401 Unauthorized
**Solution** : Se reconnecter, le token JWT a peut-être expiré (24h)

## 📝 Notes importantes

- Les dates sont formatées avec `date-fns` en français
- Les événements passés sont masqués par défaut
- Seul l'organisateur peut modifier/supprimer un événement
- Les événements complets ne peuvent plus accepter de nouveaux participants
- Les événements privés ne sont visibles que par les participants et l'organisateur (à implémenter côté backend)

## 🎯 Fonctionnalités futures

- [ ] Modification d'événements (dialog similaire à la création)
- [ ] Upload d'images pour les événements
- [ ] Système de commentaires
- [ ] Notifications de rappel
- [ ] Export calendrier (iCal)
- [ ] Partage sur les réseaux sociaux
- [ ] Événements récurrents
- [ ] Tags et catégories
