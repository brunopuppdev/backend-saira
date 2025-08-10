import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ConfigService } from '@infrastructure/config/config.service';
import { LoggerService } from '@infrastructure/logger/logger.service';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.waitForConnection();

      const appConfig = this.configService.getAppConfig();

      if (appConfig.isDevelopment) {
        this.logger.log('📊 Database connected successfully');
        this.logger.log(`Database name: ${this.connection.name}`);
        this.logger.log(`Ready state: ${this.getConnectionStateLabel()}`);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Unknown database connection error';
      this.logger.logError(
        '❌ Failed to initialize database connection',
        errorMessage,
        'DatabaseService',
      );

      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    try {
      this.logger.log('🔌 Closing database connection...');
      await this.connection.close();
      this.logger.log('✅ Database connection closed successfully');
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Unknown error closing database';

      this.logger.logError(
        '❌ Error closing database connection',
        errorMessage,
        'DatabaseService',
      );

      throw error;
    }
  }

  getConnection(): Connection {
    return this.connection;
  }

  isConnected(): boolean {
    // Usar valores numéricos diretos das constantes do mongoose
    const CONNECTED = 1;
    return this.getConnectionState() === CONNECTED;
  }

  getConnectionState(): number {
    return this.connection.readyState;
  }

  getConnectionStateLabel(): string {
    const states: Record<number, string> = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    const connectionState = this.getConnectionState();

    return states[connectionState] || 'unknown';
  }

  async waitForConnection(timeoutMs = 10000): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnected()) {
        resolve();
        return;
      }

      const timeout = setTimeout(() => {
        reject(new Error('Database connection timeout'));
      }, timeoutMs);

      this.connection.once('connected', () => {
        clearTimeout(timeout);
        resolve();
      });

      this.connection.once('error', (error: Error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }

  healthCheck(): {
    status: 'healthy' | 'unhealthy';
    connection: string;
    database: string;
    readyState: number;
    uptime?: number;
  } {
    try {
      const isHealthy = this.isConnected();

      return {
        status: isHealthy ? 'healthy' : 'unhealthy',
        connection: this.getConnectionStateLabel(),
        database: this.connection.name || 'unknown',
        readyState: this.connection.readyState,
        uptime: process.uptime(),
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Unknown healthCheck connection error';

      this.logger.logError(
        '❌ Failed to initialize healthCheck connection',
        errorMessage,
        'DatabaseService',
      );

      return {
        status: 'unhealthy',
        connection: 'error',
        database: 'unknown',
        readyState: -1,
      };
    }
  }
}
