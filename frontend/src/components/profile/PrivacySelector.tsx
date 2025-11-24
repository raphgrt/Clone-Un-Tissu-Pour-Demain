import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Users, Lock } from 'lucide-react';

type VisibilityLevel = 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';

interface PrivacySelectorProps {
  value: VisibilityLevel;
  onChange: (value: VisibilityLevel) => void;
  className?: string;
}

const visibilityOptions = [
  {
    value: 'PUBLIC' as const,
    label: 'Public',
    description: 'Visible par tous les membres',
    icon: Eye,
    color: 'bg-green-500/10 text-green-700 border-green-200',
  },
  {
    value: 'FRIENDS_ONLY' as const,
    label: 'Amis uniquement',
    description: 'Visible par vos amis seulement',
    icon: Users,
    color: 'bg-blue-500/10 text-blue-700 border-blue-200',
  },
  {
    value: 'PRIVATE' as const,
    label: 'Privé',
    description: 'Visible par vous seulement',
    icon: Lock,
    color: 'bg-red-500/10 text-red-700 border-red-200',
  },
];

export function PrivacySelector({ value, onChange, className }: PrivacySelectorProps) {
  const selectedOption = visibilityOptions.find(option => option.value === value);

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          Visibilité
        </span>
        {selectedOption && (
          <Badge variant="outline" className={selectedOption.color}>
            <selectedOption.icon className="h-3 w-3 mr-1" />
            {selectedOption.label}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {visibilityOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = value === option.value;

          return (
            <Button
              key={option.value}
              variant={isSelected ? "default" : "outline"}
              size="sm"
              onClick={() => onChange(option.value)}
              className={`justify-start h-auto p-3 ${
                isSelected ? '' : 'hover:bg-muted'
              }`}
            >
              <div className="flex flex-col items-start gap-1 w-full">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span className="font-medium text-sm">{option.label}</span>
                </div>
                <span className="text-xs text-muted-foreground text-left">
                  {option.description}
                </span>
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}