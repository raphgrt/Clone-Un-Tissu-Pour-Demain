import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { Event, Prisma } from '../../generated/prisma';
import { CreateEventDto, UpdateEventDto } from './dto/event.dto';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async create(createEventDto: CreateEventDto, organizerId: number): Promise<Event> {
    const { startDate, endDate, ...rest } = createEventDto;

    return this.prisma.event.create({
      data: {
        ...rest,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        organizerId,
      },
      include: {
        organizer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }

  async findAll(includePrivate = false): Promise<Event[]> {
    return this.prisma.event.findMany({
      where: includePrivate ? {} : { isPublic: true },
      include: {
        organizer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: {
        startDate: 'asc',
      },
    });
  }

  async findOne(id: number): Promise<Event | null> {
    return this.prisma.event.findUnique({
      where: { id },
      include: {
        organizer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }

  async update(id: number, updateEventDto: UpdateEventDto, userId: number, userRole: string): Promise<Event> {
    const event = await this.findOne(id);

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    if (event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('Seul l\'organisateur ou un administrateur peut modifier cet événement');
    }

    const { startDate, endDate, ...rest } = updateEventDto;
    const updateData: any = { ...rest };

    if (startDate) {
      updateData.startDate = new Date(startDate);
    }
    if (endDate) {
      updateData.endDate = new Date(endDate);
    }

    return this.prisma.event.update({
      where: { id },
      data: updateData,
      include: {
        organizer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }

  async remove(id: number, userId: number, userRole: string): Promise<Event> {
    const event = await this.findOne(id);

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    if (event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('Seul l\'organisateur ou un administrateur peut supprimer cet événement');
    }

    return this.prisma.event.delete({
      where: { id },
      include: {
        organizer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }

  async joinEvent(eventId: number, userId: number): Promise<any> {
    const event = await this.findOne(eventId);

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    const existingParticipation = await this.prisma.eventParticipation.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

    if (existingParticipation) {
      throw new BadRequestException('Vous êtes déjà inscrit à cet événement');
    }

    if (event.maxParticipants) {
      const participantCount = await this.prisma.eventParticipation.count({
        where: { eventId },
      });

      if (participantCount >= event.maxParticipants) {
        throw new ForbiddenException('L\'événement est complet');
      }
    }

    return this.prisma.eventParticipation.create({
      data: {
        userId,
        eventId,
        status: 'CONFIRMED',
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            startDate: true,
          },
        },
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async leaveEvent(eventId: number, userId: number): Promise<any> {
    const participation = await this.prisma.eventParticipation.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

    if (!participation) {
      throw new BadRequestException('Vous n\'êtes pas inscrit à cet événement');
    }

    return this.prisma.eventParticipation.delete({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });
  }
}
