import {
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
  } from '@nestjs/websockets';
  import { Server } from 'socketio';
  
  @WebSocketGateway()
  export class UpdatesGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer() server: Server;
  
    handleConnection(client: any, ...args: any[]) {
      console.log(`Client connected: ${client.id}`);
    }
  
    handleDisconnect(client: any) {
      console.log(`Client disconnected: ${client.id}`);
    }
  
    @SubscribeMessage('subscribeToUpdates')
    handleSubscribeToUpdates(client: any, data: any) {
      console.log(`Client ${client.id} subscribed to updates`);
    }
  
    sendUpdateToClients(update: any) {
      this.server.emit('update', update);
    }
  }
  