import { type PluginSchema, PluginSchemaType as Type } from '@spraxium/core';

const positiveInteger = { type: Type.Integer, minimum: 1 } satisfies PluginSchema;
const strings = { type: Type.Array, items: { type: Type.String } } satisfies PluginSchema;
const pem = {
  anyOf: [{ type: Type.String }, { type: Type.Object }],
  description: 'PEM content supplied as text or a Node.js Buffer.',
} satisfies PluginSchema;

export const rpcSchema: PluginSchema = {
  type: Type.Object,

  properties: {
    enabled: { type: Type.Boolean },

    host: { type: Type.String },
    port: { type: Type.Integer, minimum: 0, maximum: 65535 },

    token: { type: Type.String },
    permissions: strings,

    auth: {
      type: Type.Object,

      properties: {
        tokens: {
          type: Type.Array,
          items: {
            type: Type.Object,

            properties: {
              id: { type: Type.String },
              value: { type: Type.String },
              permissions: strings,
            },

            required: ['id', 'value', 'permissions'],
            additionalProperties: false,
          },
        },
      },

      required: ['tokens'],
      additionalProperties: false,
    },

    maxPayloadBytes: positiveInteger,
    timeoutMs: positiveInteger,
    maxConcurrentCalls: positiveInteger,

    rateLimit: {
      type: Type.Object,
      properties: {
        maxRequests: positiveInteger,
        windowMs: positiveInteger,
      },

      required: ['maxRequests', 'windowMs'],
      additionalProperties: false,
    },

    shutdownGraceMs: { type: Type.Integer, minimum: 0 },

    tls: {
      type: Type.Object,
      properties: {
        key: pem,
        cert: pem,
      },

      required: ['key', 'cert'],
      additionalProperties: false,
    },

    tlsTerminationProxy: { type: Type.Boolean },
    singletonShard: { type: Type.Integer, minimum: 0 },
  },

  additionalProperties: false,
};
