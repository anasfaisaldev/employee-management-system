import { Router } from 'express';
import { createEmployee, deleteEmployee, getEmployees, updateEmployee } from '../controllers/employeeController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
router.use(protect); // is router ke SAARE routes ke liye login zaroori

router.get('/', getEmployees);
router.post('/', createEmployee);
router.put('/:id', updateEmployee);
router.delete('/:id', authorize('Admin'), deleteEmployee); // delete sirf Admin
export default router;
