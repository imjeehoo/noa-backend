import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AppController (e2e)', () => {
  let app;
  let user1Token;
  let user2Token;
  let lobbyCode;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Authentication Flow', () => {
    it('should register user1', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          username: 'testuser1',
          password: 'password123',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(typeof res.body.access_token).toBe('string');
          user1Token = res.body.access_token;
        });
    });

    it('should register user2', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          username: 'testuser2',
          password: 'password456',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(typeof res.body.access_token).toBe('string');
          user2Token = res.body.access_token;
        });
    });

    it('should fail to register duplicate username', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          username: 'testuser1',
          password: 'differentpassword',
        })
        .expect(409);
    });

    it('should login user1 with correct credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'testuser1',
          password: 'password123',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('access_token');
          expect(typeof res.body.access_token).toBe('string');
        });
    });

    it('should fail to login with incorrect password', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'testuser1',
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('should fail to login with non-existent user', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'nonexistentuser',
          password: 'password',
        })
        .expect(401);
    });
  });

  describe('Lobby Creation', () => {
    it('should fail to create lobby without authentication', () => {
      return request(app.getHttpServer())
        .post('/lobbies')
        .send({
          name: 'Test Lobby',
          maxPlayerCount: 4,
        })
        .expect(401);
    });

    it('should create lobby for authenticated user1', () => {
      return request(app.getHttpServer())
        .post('/lobbies')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          name: 'Test Lobby',
          maxPlayerCount: 4,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('code');
          expect(res.body).toHaveProperty('name', 'Test Lobby');
          expect(res.body).toHaveProperty('status', 'idle');
          expect(res.body).toHaveProperty('maxPlayerCount', 4);
          expect(res.body).toHaveProperty('players');
          expect(Array.isArray(res.body.players)).toBe(true);
          expect(res.body.players).toHaveLength(1);
          expect(res.body.players[0]).toHaveProperty('name', 'testuser1');
          expect(res.body.players[0]).toHaveProperty('isHost', true);
          lobbyCode = res.body.code;
        });
    });
  });

  describe('Lobby Operations', () => {
    it('should get all lobbies for authenticated user', () => {
      return request(app.getHttpServer())
        .get('/lobbies')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          const lobby = res.body.find((l) => l.code === lobbyCode);
          expect(lobby).toBeDefined();
          expect(lobby.name).toBe('Test Lobby');
        });
    });

    it('should fail to get lobbies without authentication', () => {
      return request(app.getHttpServer()).get('/lobbies').expect(401);
    });

    it('should get specific lobby by code', () => {
      return request(app.getHttpServer())
        .get(`/lobbies/${lobbyCode}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('code', lobbyCode);
          expect(res.body).toHaveProperty('name', 'Test Lobby');
          expect(res.body.players).toHaveLength(1);
        });
    });

    it('should allow user2 to join the lobby', () => {
      return request(app.getHttpServer())
        .post(`/lobbies/${lobbyCode}/join`)
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('code', lobbyCode);
          expect(res.body.players).toHaveLength(2);
          const user1 = res.body.players.find((p) => p.name === 'testuser1');
          const user2 = res.body.players.find((p) => p.name === 'testuser2');
          expect(user1).toBeDefined();
          expect(user1.isHost).toBe(true);
          expect(user2).toBeDefined();
          expect(user2.isHost).toBe(false);
        });
    });

    it('should fail to join lobby without authentication', () => {
      return request(app.getHttpServer())
        .post(`/lobbies/${lobbyCode}/join`)
        .expect(401);
    });

    it('should show both players in the lobby', () => {
      return request(app.getHttpServer())
        .get(`/lobbies/${lobbyCode}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.players).toHaveLength(2);
        });
    });

    it('should allow user2 to leave the lobby', () => {
      return request(app.getHttpServer())
        .post(`/lobbies/${lobbyCode}/leave`)
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(201)
        .expect((res) => {
          expect(res.body.players).toHaveLength(1);
          expect(res.body.players[0].name).toBe('testuser1');
        });
    });

    it('should fail to leave lobby without authentication', () => {
      return request(app.getHttpServer())
        .post(`/lobbies/${lobbyCode}/leave`)
        .expect(401);
    });

    it('should allow host (user1) to delete the lobby', () => {
      return request(app.getHttpServer())
        .delete(`/lobbies/${lobbyCode}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);
    });

    it('should return undefined for deleted lobby', () => {
      return request(app.getHttpServer())
        .get(`/lobbies/${lobbyCode}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toEqual({});
        });
    });
  });
});
