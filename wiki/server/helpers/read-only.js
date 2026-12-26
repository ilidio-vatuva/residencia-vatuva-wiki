/**
 * The wiki is being replaced by the documents of the Residência (Epic 98): its
 * pages can be read, not changed. The administrators skip the permissions of the
 * groups, so the server itself refuses. `WIKI_READ_ONLY=false` opens it again.
 */
const MESSAGE = 'A wiki está só de leitura. Escreve em Documentos, na Residência.'

// What changes content. Sign-in, accounts and administration keep working.
const CONTENT_MUTATIONS = [
  'PageMutation',
  'AssetMutation',
  'CommentMutation',
  'NavigationMutation',
  'StorageMutation'
]

const isReadOnly = () => process.env.WIKI_READ_ONLY !== 'false'

const refusal = () => ({
  responseResult: {
    succeeded: false,
    errorCode: 1,
    slug: 'WikiReadOnly',
    message: MESSAGE
  }
})

/** Replaces every resolver that changes content by a refusal. */
function closeMutations (resolvers) {
  if (!isReadOnly()) {
    return resolvers
  }
  const closed = { ...resolvers }
  for (const type of CONTENT_MUTATIONS) {
    closed[type] = Object.fromEntries(
      Object.keys(resolvers[type] || {}).map(name => [name, async () => refusal()])
    )
  }
  return closed
}

/** The REST API and the uploads do not go through GraphQL. */
function refuseWrites (req, res, next) {
  const writes = !['GET', 'HEAD', 'OPTIONS'].includes(req.method)
  const content = /^\/(api|u)(\/|$)/i.test(req.path)
  if (isReadOnly() && writes && content) {
    return res.status(403).json({ succeeded: false, error: MESSAGE, message: MESSAGE })
  }
  next()
}

/** The editor: say why, instead of letting somebody write a text that cannot be saved. */
function refuseEditor (req, res, next) {
  if (!isReadOnly()) {
    return next()
  }
  const err = new Error(MESSAGE)
  err.status = 403
  next(err)
}

module.exports = { CONTENT_MUTATIONS, MESSAGE, closeMutations, isReadOnly, refuseEditor, refuseWrites }
