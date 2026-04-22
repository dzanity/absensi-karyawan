import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
  },
})
export class NotificationGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationGateway.name);
  private adminClients: Map<string, Socket> = new Map();

  constructor(private jwtService: JwtService) {}

  afterInit(server: Server) {
    this.logger.log('Notification WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      const token =
        (client.handshake.auth?.token as string) ||
        (client.handshake.headers?.authorization?.replace('Bearer ', '') as string);

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      (client as any).user = payload;

      if (payload.role === 'admin') {
        this.adminClients.set(client.id, client);
        this.logger.log(`Admin connected: ${payload.email} (${client.id})`);
      } else {
        this.logger.log(
          `Employee connected: ${payload.email} (${client.id})`,
        );
      }
    } catch (error) {
      this.logger.warn(`Unauthorized WebSocket connection: ${client.id}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.adminClients.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  sendToAdmins(event: string, data: any) {
    this.adminClients.forEach((client) => {
      client.emit(event, data);
    });
    this.logger.log(
      `Notification sent to ${this.adminClients.size} admin client(s): ${event}`,
    );
  }
}
