# Permissions
"Own" = created by that customer. "Assigned" = assigned to that operator.

| Action | Admin | Operator | Customer |
|---|---|---|---|
| Create request | No | No | Yes |
| View requests | All | Assigned | Own |
| Cancel before collection | Yes | No | Own |
| Approve, reject, assign | Yes | No | No |
| Schedule and record collection | No | Assigned | No |
| Pay | No | No | Own |
| View payments | All | No | Own |
| Record recycling, complete | No | Assigned | No |
| View recycling results | All | Assigned | Own |
| Manage categories, areas, operators | Yes | No | No |
| Manage recycling centers | Yes | No | No |
| View active categories | Yes | Yes | Yes (public too) |
| Edit own profile | Yes | Yes | Yes |
| View notifications | Own | Own | Own |
| AI assistant | No | No | Yes |

## Rules
- The server checks every permission. Hiding a button is not security.
- Nobody can change their own role.
- Only admin creates operators.
- Fees are calculated by the system. Nobody types them in.