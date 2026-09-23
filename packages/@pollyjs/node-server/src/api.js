import path from 'path';

import fs from 'fs-extra';
import { assert } from '@pollyjs/utils';

export default class API {
  constructor(options = {}) {
    const { recordingsDir } = options;

    assert(
      `Invalid recordings directory provided. Expected string, received: "${typeof recordingsDir}".`,
      typeof recordingsDir === 'string'
    );

    this.recordingsDir = recordingsDir;
  }

  getRecording(recording) {
    let recordingFilename;

    try {
      recordingFilename = this.filenameFor(recording);
    } catch (error) {
      return this.respond(400, { error: error.message });
    }

    if (fs.existsSync(recordingFilename)) {
      return this.respond(200, fs.readJsonSync(recordingFilename));
    }

    return this.respond(204);
  }

  saveRecording(recording, data) {
    let recordingFilename;

    try {
      recordingFilename = this.filenameFor(recording);
    } catch (error) {
      return this.respond(400, { error: error.message });
    }

    fs.outputJsonSync(recordingFilename, data, {
      spaces: 2
    });

    return this.respond(201);
  }

  deleteRecording(recording) {
    let recordingFilename;

    try {
      recordingFilename = this.filenameFor(recording);
    } catch (error) {
      return this.respond(400, { error: error.message });
    }

    if (fs.existsSync(recordingFilename)) {
      fs.removeSync(recordingFilename);
    }

    return this.respond(200);
  }

  filenameFor(recording) {
    assert(
      `Invalid recording name provided. Expected string, received: "${typeof recording}".`,
      typeof recording === 'string' && recording.length > 0
    );

    let sanitizedRecording = recording;

    try {
      sanitizedRecording = decodeURIComponent(recording);
    } catch (_e) {
      // If malformed URI sequence, keep original string
    }

    const resolvedBase = path.resolve(this.recordingsDir);
    const targetPath = path.resolve(resolvedBase, recording, 'recording.har');
    const decodedTargetPath = path.resolve(
      resolvedBase,
      sanitizedRecording,
      'recording.har'
    );

    const relative = path.relative(resolvedBase, targetPath);
    const decodedRelative = path.relative(resolvedBase, decodedTargetPath);

    if (
      relative.startsWith('..') ||
      path.isAbsolute(relative) ||
      decodedRelative.startsWith('..') ||
      path.isAbsolute(decodedRelative)
    ) {
      throw new Error(
        `Invalid recording name "${recording}". Path traversal is not permitted.`
      );
    }

    return targetPath;
  }

  respond(status, body) {
    return { status, body };
  }
}
