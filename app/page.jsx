"use client"

import { useState, useEffect, useMemo } from "react"
import { Search, ChevronUp, ChevronDown, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function UserDataApp() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortField, setSortField] = useState("name")
  const [sortDirection, setSortDirection] = useState("asc")
  const [currentPage, setCurrentPage] = useState(1)
  const usersPerPage = 5

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const response = await fetch("https://jsonplaceholder.typicode.com/users")
        const userData = await response.json()

        // Transform data to include role (since API doesn't provide it)
        const usersWithRoles = userData.map((user) => ({
          ...user,
          role: ["Admin", "User", "Manager", "Editor"][Math.floor(Math.random() * 4)],
        }))

        setUsers(usersWithRoles)
      } catch (error) {
        console.error("Error fetching users:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  // Filter and sort users
  const filteredAndSortedUsers = useMemo(() => {
    const filtered = users.filter((user) => user.name.toLowerCase().includes(searchTerm.toLowerCase()))

    filtered.sort((a, b) => {
      const aValue = a[sortField].toLowerCase()
      const bValue = b[sortField].toLowerCase()

      if (sortDirection === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
      }
    })

    return filtered
  }, [users, searchTerm, sortField, sortDirection])

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedUsers.length / usersPerPage)
  const startIndex = (currentPage - 1) * usersPerPage
  const paginatedUsers = filteredAndSortedUsers.slice(startIndex, startIndex + usersPerPage)

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
    setCurrentPage(1) // Reset to first page when sorting
  }

  // Handle search
  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1) // Reset to first page when searching
  }

  // Pagination controls
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  const getRoleBadgeStyles = (role) => {
    switch (role) {
      case "Admin":
        return "bg-destructive/10 text-destructive"
      case "Manager":
        return "bg-primary/10 text-primary"
      case "Editor":
        return "bg-secondary/10 text-secondary"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronUp className="w-4 h-4 opacity-30" />
    return sortDirection === "asc" ? (
      <ChevronUp className="w-4 h-4 text-primary" />
    ) : (
      <ChevronDown className="w-4 h-4 text-primary" />
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading users...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <Users className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">User Management</h1>
                <p className="text-sm text-muted-foreground">Manage and search user data</p>
              </div>
            </div>
            <div className="text-sm text-muted-foreground">{filteredAndSortedUsers.length} users found</div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {/* Search Bar */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="text"
                placeholder="Search users by name..."
                value={searchTerm}
                onChange={handleSearch}
                className="pl-10 h-12 text-base"
              />
            </div>
          </CardContent>
        </Card>

        {/* User Data Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">User Directory</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {paginatedUsers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No users found matching your search.</p>
              </div>
            ) : (
              <>
                {/* Table Header */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted border-b border-border">
                  <button
                    onClick={() => handleSort("name")}
                    className="flex items-center gap-2 text-left font-semibold text-foreground hover:text-primary transition-colors"
                  >
                    Name
                    <SortIcon field="name" />
                  </button>
                  <button
                    onClick={() => handleSort("email")}
                    className="flex items-center gap-2 text-left font-semibold text-foreground hover:text-primary transition-colors"
                  >
                    Email
                    <SortIcon field="email" />
                  </button>
                  <div className="font-semibold text-foreground">Role</div>
                  <div className="font-semibold text-foreground">Company</div>
                </div>

                {/* Table Rows */}
                {paginatedUsers.map((user, index) => (
                  <div
                    key={user.id}
                    className={`grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border-b border-border hover:bg-muted/50 transition-colors ${
                      index % 2 === 0 ? "bg-background" : "bg-card"
                    }`}
                  >
                    <div className="font-medium text-foreground">{user.name}</div>
                    <div className="text-muted-foreground break-all">{user.email}</div>
                    <div>
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeStyles(user.role)}`}
                      >
                        {user.role}
                      </span>
                    </div>
                    <div className="text-muted-foreground">{user.company.name}</div>
                  </div>
                ))}
              </>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(startIndex + usersPerPage, filteredAndSortedUsers.length)} of{" "}
              {filteredAndSortedUsers.length} users
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(currentPage - 2 + i, totalPages - 4 + i))
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => goToPage(pageNum)}
                    className="w-10"
                  >
                    {pageNum}
                  </Button>
                )
              })}

              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
