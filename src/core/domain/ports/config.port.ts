import {
  AppConfigVO,
  DatabaseConfigVO,
  AuthConfigVO,
} from '../value-objects/config.vo';

export interface IConfigPort {
  getAppConfig(): AppConfigVO;
  getDatabaseConfig(): DatabaseConfigVO;
  getAuthConfig(): AuthConfigVO;
}
