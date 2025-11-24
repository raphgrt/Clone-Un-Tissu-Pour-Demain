import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface Role {
  id: number;
  name: string;
  color?: string;
}

interface RoleTagsProps {
  baseRole: 'ADMIN' | 'MODERATOR' | 'MEMBER';
  roles?: Role[];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BASE_ROLE_COLORS = {
  ADMIN: '#dc2626', // Rouge
  MODERATOR: '#f59e0b', // Orange
  MEMBER: '#10b981', // Vert
};

const BASE_ROLE_LABELS = {
  ADMIN: 'Administrateur',
  MODERATOR: 'Modérateur',
  MEMBER: 'Membre',
};

export function RoleTags({ baseRole, roles = [], size = 'md', className }: RoleTagsProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-0.5',
    lg: 'text-base px-3 py-1',
  };

  return (
    <div className={cn('flex flex-wrap gap-1', className)}>
      {/* Rôle de base */}
      <Badge
        variant="secondary"
        className={cn(
          sizeClasses[size],
          'border-0 text-white font-medium'
        )}
        style={{ backgroundColor: BASE_ROLE_COLORS[baseRole] }}
      >
        {BASE_ROLE_LABELS[baseRole]}
      </Badge>

      {/* Rôles personnalisés */}
      {roles.map((role) => (
        <Badge
          key={role.id}
          variant="outline"
          className={cn(
            sizeClasses[size],
            'border-2 font-medium',
            role.color ? 'text-white' : 'text-sky-700 border-sky-200 bg-sky-50'
          )}
          style={
            role.color
              ? {
                  backgroundColor: role.color,
                  borderColor: role.color,
                }
              : {}
          }
        >
          {role.name}
        </Badge>
      ))}
    </div>
  );
}

interface SingleRoleTagProps {
  role: Role;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onRemove?: () => void;
}

export function SingleRoleTag({ role, size = 'md', className, onRemove }: SingleRoleTagProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-0.5',
    lg: 'text-base px-3 py-1',
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        sizeClasses[size],
        'border-2 font-medium',
        role.color ? 'text-white' : 'text-sky-700 border-sky-200 bg-sky-50',
        onRemove && 'pr-1',
        className
      )}
      style={
        role.color
          ? {
              backgroundColor: role.color,
              borderColor: role.color,
            }
          : {}
      }
    >
      {role.name}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 text-xs opacity-70 hover:opacity-100"
        >
          ✕
        </button>
      )}
    </Badge>
  );
}