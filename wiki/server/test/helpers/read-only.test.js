const fs = require('fs')
const path = require('path')
const readOnly = require('../../helpers/read-only')

const request = (method, url) => {
  const res = { status: jest.fn(() => res), json: jest.fn() }
  const next = jest.fn()
  readOnly.refuseWrites({ method, path: url }, res, next)
  return { res, next }
}

describe('helpers/read-only', () => {
  afterEach(() => {
    delete process.env.WIKI_READ_ONLY
  })

  test('no content mutation runs, the others stay', async () => {
    const create = jest.fn()
    const login = jest.fn()
    const closed = readOnly.closeMutations({
      PageMutation: { create, delete: create },
      AuthenticationMutation: { login }
    })
    const answer = await closed.PageMutation.create()
    expect(answer.responseResult).toMatchObject({ succeeded: false, message: readOnly.MESSAGE })
    expect((await closed.PageMutation.delete()).responseResult.succeeded).toBe(false)
    expect(create).not.toHaveBeenCalled()
    expect(closed.AuthenticationMutation.login).toBe(login)
  })

  test('the closed types exist in the schema', () => {
    const dir = path.join(__dirname, '../../graph/schemas')
    const schema = fs.readdirSync(dir).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n')
    for (const type of readOnly.CONTENT_MUTATIONS) {
      expect(schema).toMatch(new RegExp(`type ${type} \\{`))
    }
  })

  test('the REST API and the uploads refuse writes, not reads', () => {
    for (const [method, url] of [['POST', '/api/pages'], ['PUT', '/api/pages/1'], ['POST', '/u'], ['POST', '/API/pages/1/comments']]) {
      const { res, next } = request(method, url)
      expect(res.status).toHaveBeenCalledWith(403)
      expect(next).not.toHaveBeenCalled()
    }
    for (const [method, url] of [['GET', '/api/pages/1'], ['GET', '/u'], ['POST', '/graphql'], ['POST', '/login']]) {
      expect(request(method, url).next).toHaveBeenCalled()
    }
  })

  test('WIKI_READ_ONLY=false opens it again', () => {
    process.env.WIKI_READ_ONLY = 'false'
    const resolvers = { PageMutation: { create: jest.fn() } }
    expect(readOnly.closeMutations(resolvers)).toBe(resolvers)
    expect(request('POST', '/api/pages').next).toHaveBeenCalled()
  })
})
