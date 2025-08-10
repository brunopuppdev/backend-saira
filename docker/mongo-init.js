// Script de inicialização do MongoDB
db = db.getSiblingDB('saira');

// Criar usuário da aplicação
db.createUser({
  user: 'saira_user',
  pwd: 'saira_password',
  roles: [
    {
      role: 'readWrite',
      db: 'saira',
    },
  ],
});

// Criar coleções iniciais
db.createCollection('users');
db.createCollection('profiles');

// Inserir dados iniciais se necessário
db.users.insertOne({
  email: 'admin@saira.com',
  name: 'Admin',
  role: 'admin',
  createdAt: new Date(),
});

print('MongoDB initialization completed');
