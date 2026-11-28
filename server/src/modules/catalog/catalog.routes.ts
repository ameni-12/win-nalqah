// Public, read-only catalogue endpoints. Handlers only map HTTP ⇄ service calls
// (Express 5 forwards rejected promises to the error handler).
import { Router } from 'express'
import { objectIdParam, parseInput } from '../../lib/http.ts'
import { getCategoryOverview, listCategories } from '../categories/categories.service.ts'
import { searchMarketplace, searchQuerySchema } from '../search/search.service.ts'
import { getService, getServiceOccupancy, listServices, serviceQuerySchema } from '../services/services.service.ts'
import { getShop, listShopCities, listShops, shopQuerySchema } from '../shops/shops.service.ts'
import { getProduct, listProducts, productQuerySchema } from './products.service.ts'

export const catalogRouter = Router()

catalogRouter.get('/categories', async (_req, res) => {
  res.json(await listCategories())
})
catalogRouter.get('/categories/overview', async (_req, res) => {
  res.json(await getCategoryOverview())
})

catalogRouter.get('/shops', async (req, res) => {
  res.json(await listShops(parseInput(shopQuerySchema, req.query)))
})
// Declared before /shops/:shopId so "cities" is not read as an id.
catalogRouter.get('/shops/cities', async (_req, res) => {
  res.json(await listShopCities())
})
catalogRouter.get('/shops/:shopId', async (req, res) => {
  res.json(await getShop(objectIdParam(req.params.shopId, 'Shop')))
})

catalogRouter.get('/products', async (req, res) => {
  res.json(await listProducts(parseInput(productQuerySchema, req.query)))
})
catalogRouter.get('/products/:productId', async (req, res) => {
  res.json(await getProduct(objectIdParam(req.params.productId, 'Product')))
})

catalogRouter.get('/services', async (req, res) => {
  res.json(await listServices(parseInput(serviceQuerySchema, req.query)))
})
catalogRouter.get('/services/:serviceId', async (req, res) => {
  res.json(await getService(objectIdParam(req.params.serviceId, 'Service')))
})
catalogRouter.get('/services/:serviceId/occupancy', async (req, res) => {
  res.set('Cache-Control', 'no-store').json(await getServiceOccupancy(objectIdParam(req.params.serviceId, 'Service')))
})

catalogRouter.get('/search', async (req, res) => {
  res.json(await searchMarketplace(parseInput(searchQuerySchema, req.query)))
})
