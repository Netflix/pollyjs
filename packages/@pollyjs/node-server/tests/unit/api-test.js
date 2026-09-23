import http from 'http';
import path from 'path';

import fs from 'fs-extra';
import express from 'express';
import rimraf from 'rimraf';

import API from '../../src/api';
import registerAPI from '../../src/express/register-api';

const RECORDINGS_DIR = path.resolve(
  'packages/@pollyjs/node-server/test_recordings'
);

describe('Unit | API', function () {
  beforeEach(function () {
    fs.ensureDirSync(RECORDINGS_DIR);
    this.api = new API({ recordingsDir: RECORDINGS_DIR });
  });

  afterEach(function () {
    rimraf.sync(RECORDINGS_DIR);
  });

  it('should exist', function () {
    expect(API).to.be.a('function');
  });

  describe('filenameFor', function () {
    it('resolves valid recording names', function () {
      const filename = this.api.filenameFor('valid-recording');

      expect(filename).to.equal(
        path.join(RECORDINGS_DIR, 'valid-recording', 'recording.har')
      );
    });

    it('resolves valid nested recording names', function () {
      const filename = this.api.filenameFor('nested/sub/valid-recording');

      expect(filename).to.equal(
        path.join(
          RECORDINGS_DIR,
          'nested',
          'sub',
          'valid-recording',
          'recording.har'
        )
      );
    });

    it('rejects path traversal with ..', function () {
      expect(() => this.api.filenameFor('../../evil')).to.throw(
        /Path traversal is not permitted/
      );
    });

    it('rejects URL-encoded path traversal', function () {
      expect(() => this.api.filenameFor('%2e%2e%2f%2e%2e%2fevil')).to.throw(
        /Path traversal is not permitted/
      );
    });

    it('rejects Windows-style path traversal', function () {
      expect(() => this.api.filenameFor('..\\..\\evil')).to.throw(
        /Path traversal is not permitted/
      );
    });

    it('rejects absolute paths', function () {
      expect(() => this.api.filenameFor('/tmp/evil')).to.throw(
        /Path traversal is not permitted/
      );
    });
  });

  describe('Operations with path traversal', function () {
    it('getRecording returns 400 on traversal', function () {
      const res = this.api.getRecording('../../evil');

      expect(res.status).to.equal(400);
      expect(res.body).to.have.property('error');
    });

    it('saveRecording returns 400 and does not write out-of-bounds files', function () {
      const evilDir = path.resolve(RECORDINGS_DIR, '..', 'evil_test_dir');
      const res = this.api.saveRecording('../evil_test_dir/hack', {
        pwned: true
      });

      expect(res.status).to.equal(400);
      expect(res.body).to.have.property('error');
      expect(fs.existsSync(evilDir)).to.be.false;
    });

    it('deleteRecording returns 400 on traversal', function () {
      const res = this.api.deleteRecording('../../evil');

      expect(res.status).to.equal(400);
      expect(res.body).to.have.property('error');
    });
  });

  describe('Express Routes', function () {
    beforeEach(function () {
      this.app = express();
      registerAPI(this.app, {
        recordingsDir: RECORDINGS_DIR,
        apiNamespace: '/polly'
      });
    });

    it('POST rejects path traversal with 400', function (done) {
      const server = this.app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;

        const req = http.request(
          {
            hostname: '127.0.0.1',
            port,
            path: '/polly/%2e%2e%2f%2e%2e%2fevil',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          },
          (res) => {
            let body = '';

            res.on('data', (chunk) => (body += chunk));
            res.on('end', () => {
              server.close();
              expect(res.statusCode).to.equal(400);

              const json = JSON.parse(body);

              expect(json).to.have.property('error');
              done();
            });
          }
        );

        req.write(JSON.stringify({ pwned: true }));
        req.end();
      });
    });

    it('GET rejects path traversal with 400', function (done) {
      const server = this.app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;

        http.get(
          {
            hostname: '127.0.0.1',
            port,
            path: '/polly/%2e%2e%2f%2e%2e%2fevil'
          },
          (res) => {
            let body = '';

            res.on('data', (chunk) => (body += chunk));
            res.on('end', () => {
              server.close();
              expect(res.statusCode).to.equal(400);

              const json = JSON.parse(body);

              expect(json).to.have.property('error');
              done();
            });
          }
        );
      });
    });
  });
});
